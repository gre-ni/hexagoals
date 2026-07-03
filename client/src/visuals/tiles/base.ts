import { lighten, theme } from '../theme'

export interface TileState {
  done: boolean
  /** Project colour; open tiles are filled with it. */
  color?: string
  /** Subitem tiles get a lighter version of the project colour. */
  subitem?: boolean
}

export type TileDrawFn = (
  ctx: CanvasRenderingContext2D,
  corners: { x: number; y: number }[],
  state: TileState,
) => void

export function traceHex(
  ctx: CanvasRenderingContext2D,
  corners: { x: number; y: number }[],
): void {
  ctx.beginPath()
  ctx.moveTo(corners[0].x, corners[0].y)
  for (const corner of corners.slice(1)) {
    ctx.lineTo(corner.x, corner.y)
  }
  ctx.closePath()
}

/** Default tile: filled with the project colour (lighter for subitems), grey when done. */
export const drawBase: TileDrawFn = (ctx, corners, state) => {
  traceHex(ctx, corners)
  let fill = state.color ?? theme.tile.openFill
  if (state.color && state.subitem) fill = lighten(state.color, theme.tile.subitemLighten)
  ctx.fillStyle = state.done ? theme.tile.doneFill : fill
  ctx.fill()
  ctx.strokeStyle = theme.tile.stroke
  ctx.lineWidth = theme.tile.lineWidth
  ctx.stroke()
}
