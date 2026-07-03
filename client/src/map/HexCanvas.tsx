import { useCallback, useEffect, useRef, useState } from 'react'
import { HEX_SIZE, hexCorners, hexToPixel, pixelToFractionalAxial, pixelToHex } from './projection'
import { axialKey } from './grid'
import type { Axial } from './grid'
import { canPlaceOneoff } from './layout'
import type { Tile } from './layout'
import { theme, ui } from '../visuals/theme'
import {
  BASE_TILE_VARIANT,
  DEFAULT_TILE_VARIANT,
  ONEOFF_TILE_VARIANT,
  SETUP_TILE_VARIANT,
  tileVariants,
} from '../visuals/tiles'

interface HexCanvasProps {
  tiles: Map<string, Tile>
  onTileClick: (tile: Tile) => void
  /** Click on an empty hex where a one-off may be placed (adjacent to claimed tiles). */
  onEmptyClick: (coord: Axial) => void
}

const ZOOM_MIN = 0.3
const ZOOM_MAX = 3
/** Pointer movement below this many px counts as a click, above as a drag. */
const DRAG_THRESHOLD = 4

/** Full-area canvas: backdrop grid, base cluster and item tiles, pan + zoom. */
export default function HexCanvas({ tiles, onTileClick, onEmptyClick }: HexCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const camera = useRef({ x: 0, y: 0, zoom: 1, initialized: false })
  const drag = useRef<{ startX: number; startY: number; moved: boolean } | null>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; label: string } | null>(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const dpr = window.devicePixelRatio || 1
    const width = container.clientWidth
    const height = container.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)

    const cam = camera.current
    if (!cam.initialized) {
      // start with the realm base (world origin) at the canvas centre
      cam.x = width / 2
      cam.y = height / 2
      cam.initialized = true
    }

    ctx.fillStyle = theme.canvas.background
    ctx.fillRect(0, 0, width, height)

    ctx.translate(cam.x, cam.y)
    ctx.scale(cam.zoom, cam.zoom)

    // Backdrop: iterate the axial bounding box of the visible world area,
    // culling per hex (with rotation the box is a superset of the viewport).
    const toWorld = (sx: number, sy: number) => ({
      x: (sx - cam.x) / cam.zoom,
      y: (sy - cam.y) / cam.zoom,
    })
    const cornersWorld = [toWorld(0, 0), toWorld(width, 0), toWorld(0, height), toWorld(width, height)]
    const frac = cornersWorld.map((c) => pixelToFractionalAxial(c.x, c.y))
    const qMin = Math.floor(Math.min(...frac.map((f) => f.q))) - 1
    const qMax = Math.ceil(Math.max(...frac.map((f) => f.q))) + 1
    const rMin = Math.floor(Math.min(...frac.map((f) => f.r))) - 1
    const rMax = Math.ceil(Math.max(...frac.map((f) => f.r))) + 1
    const margin = 2 * HEX_SIZE // one hex diameter of slack around the viewport
    const xMin = cornersWorld[0].x - margin
    const xMax = cornersWorld[3].x + margin
    const yMin = Math.min(...cornersWorld.map((c) => c.y)) - margin
    const yMax = Math.max(...cornersWorld.map((c) => c.y)) + margin
    ctx.strokeStyle = theme.canvas.backdropStroke
    ctx.lineWidth = theme.canvas.backdropLineWidth / cam.zoom
    ctx.beginPath()
    for (let r = rMin; r <= rMax; r++) {
      for (let q = qMin; q <= qMax; q++) {
        const center = hexToPixel({ q, r })
        if (center.x < xMin || center.x > xMax || center.y < yMin || center.y > yMax) continue
        const corners = hexCorners({ q, r })
        ctx.moveTo(corners[0].x, corners[0].y)
        for (const corner of corners.slice(1)) ctx.lineTo(corner.x, corner.y)
        ctx.closePath()
      }
    }
    ctx.stroke()

    const variantFor = {
      base: BASE_TILE_VARIANT,
      setup: SETUP_TILE_VARIANT,
      item: DEFAULT_TILE_VARIANT,
      oneoff: ONEOFF_TILE_VARIANT,
    }
    for (const tile of tiles.values()) {
      tileVariants[variantFor[tile.kind]](ctx, hexCorners(tile.coord), {
        done: Boolean(tile.item?.done || tile.oneoff?.done),
        color: tile.color,
        subitem: tile.item?.parent_id != null,
      })
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }, [tiles])

  useEffect(() => {
    draw()
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(draw)
    observer.observe(container)
    return () => observer.disconnect()
  }, [draw])

  const zoomAt = useCallback(
    (sx: number, sy: number, factor: number) => {
      const cam = camera.current
      const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, cam.zoom * factor))
      // keep the world point under (sx, sy) fixed while zooming
      cam.x = sx - ((sx - cam.x) / cam.zoom) * next
      cam.y = sy - ((sy - cam.y) / cam.zoom) * next
      cam.zoom = next
      draw()
    },
    [draw],
  )

  // Wheel zoom needs a non-passive listener to preventDefault page scrolling.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * 0.002))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, startY: e.clientY, moved: false }
  }

  /** The tile under a pointer event, or undefined. */
  const tileAt = (e: React.PointerEvent<HTMLCanvasElement>): Tile | undefined => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cam = camera.current
    const hex = pixelToHex(
      (e.clientX - rect.left - cam.x) / cam.zoom,
      (e.clientY - rect.top - cam.y) / cam.zoom,
    )
    return tiles.get(axialKey(hex))
  }

  const tooltipLabel = (tile: Tile): string => {
    if (tile.kind === 'base') return 'Realm base'
    if (tile.kind === 'setup') return `[${tile.projectName}] project setup`
    if (tile.kind === 'oneoff') return `[One-off] ${tile.oneoff?.text}`
    return `[${tile.projectName}] ${tile.item?.text}`
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) {
      const tile = tileAt(e)
      const rect = e.currentTarget.getBoundingClientRect()
      setTooltip(
        tile
          ? { x: e.clientX - rect.left + 12, y: e.clientY - rect.top + 12, label: tooltipLabel(tile) }
          : null,
      )
      return
    }
    if (
      !drag.current.moved &&
      Math.hypot(e.clientX - drag.current.startX, e.clientY - drag.current.startY) <
        DRAG_THRESHOLD
    ) {
      return
    }
    drag.current.moved = true
    setTooltip(null)
    camera.current.x += e.movementX
    camera.current.y += e.movementY
    draw()
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDrag = drag.current?.moved
    drag.current = null
    if (wasDrag) return
    const rect = e.currentTarget.getBoundingClientRect()
    const cam = camera.current
    const hex = pixelToHex(
      (e.clientX - rect.left - cam.x) / cam.zoom,
      (e.clientY - rect.top - cam.y) / cam.zoom,
    )
    const tile = tiles.get(axialKey(hex))
    if (tile) onTileClick(tile)
    else if (canPlaceOneoff(hex, tiles)) onEmptyClick(hex)
  }

  const zoomFromButton = (factor: number) => {
    const container = containerRef.current
    if (!container) return
    zoomAt(container.clientWidth / 2, container.clientHeight / 2, factor)
  }

  return (
    <div ref={containerRef} className="relative h-full flex-1 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setTooltip(null)}
      />
      {tooltip && (
        <div className={ui.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
          {tooltip.label}
        </div>
      )}
      <div className={ui.zoomControls}>
        <button
          className={ui.zoomButton}
          type="button"
          aria-label="Zoom in"
          onClick={() => zoomFromButton(1.25)}
        >
          +
        </button>
        <button
          className={ui.zoomButton}
          type="button"
          aria-label="Zoom out"
          onClick={() => zoomFromButton(0.8)}
        >
          −
        </button>
      </div>
    </div>
  )
}
