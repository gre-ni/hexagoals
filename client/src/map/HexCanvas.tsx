import { useCallback, useEffect, useRef } from 'react'
import { MAP_ORIGIN, hexCorners, hexToPixel, pixelToHex } from './projection'
import { axialKey } from './grid'
import type { Tile } from './layout'
import type { Item } from '../types'
import { theme } from '../visuals/theme'
import { DEFAULT_TILE_VARIANT, tileVariants } from '../visuals/tiles'

interface HexCanvasProps {
  tiles: Map<string, Tile>
  onToggle: (item: Item) => void
}

/** Full-area canvas: faint backdrop grid + one tile per todo item. */
export default function HexCanvas({ tiles, onToggle }: HexCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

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

    ctx.fillStyle = theme.canvas.background
    ctx.fillRect(0, 0, width, height)

    ctx.translate(MAP_ORIGIN.x, MAP_ORIGIN.y)

    // Backdrop: every hex whose centre falls inside the viewport
    ctx.strokeStyle = theme.canvas.backdropStroke
    ctx.lineWidth = theme.canvas.backdropLineWidth
    const topLeft = pixelToHex(-MAP_ORIGIN.x, -MAP_ORIGIN.y)
    const bottomRight = pixelToHex(width - MAP_ORIGIN.x, height - MAP_ORIGIN.y)
    for (let r = topLeft.r - 1; r <= bottomRight.r + 1; r++) {
      // q range shifts with r because axial columns slant
      const qStart = pixelToHex(-MAP_ORIGIN.x, hexToPixel({ q: 0, r }).y).q
      const qEnd = pixelToHex(width - MAP_ORIGIN.x, hexToPixel({ q: 0, r }).y).q
      for (let q = qStart - 1; q <= qEnd + 1; q++) {
        const corners = hexCorners({ q, r })
        ctx.beginPath()
        ctx.moveTo(corners[0].x, corners[0].y)
        for (const corner of corners.slice(1)) {
          ctx.lineTo(corner.x, corner.y)
        }
        ctx.closePath()
        ctx.stroke()
      }
    }

    const drawTile = tileVariants[DEFAULT_TILE_VARIANT]
    for (const tile of tiles.values()) {
      drawTile(ctx, hexCorners(tile.coord), { done: !!tile.item.done })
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

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const hex = pixelToHex(
      e.clientX - rect.left - MAP_ORIGIN.x,
      e.clientY - rect.top - MAP_ORIGIN.y,
    )
    const tile = tiles.get(axialKey(hex))
    if (tile) onToggle(tile.item)
  }

  return (
    <div ref={containerRef} className="relative h-full flex-1 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" onClick={handleClick} />
    </div>
  )
}
