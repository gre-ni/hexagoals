import { theme } from '../theme'

export interface TileState {
  done: boolean
}

export type TileDrawFn = (
  ctx: CanvasRenderingContext2D,
  corners: { x: number; y: number }[],
  state: TileState,
) => void

/** Default tile: flat fill, grey when done. */
export const drawBase: TileDrawFn = (ctx, corners, state) => {
  ctx.beginPath()
  ctx.moveTo(corners[0].x, corners[0].y)
  for (const corner of corners.slice(1)) {
    ctx.lineTo(corner.x, corner.y)
  }
  ctx.closePath()
  ctx.fillStyle = state.done ? theme.tile.doneFill : theme.tile.openFill
  ctx.fill()
  ctx.strokeStyle = theme.tile.stroke
  ctx.lineWidth = theme.tile.lineWidth
  ctx.stroke()
}
