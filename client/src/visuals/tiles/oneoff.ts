import { theme } from '../theme'
import { traceHex } from './base'
import type { TileDrawFn } from './base'

/** One-off task tile: the special category's own colour, grey when done. */
export const drawOneoff: TileDrawFn = (ctx, corners, state) => {
  traceHex(ctx, corners)
  ctx.fillStyle = state.done ? theme.tile.doneFill : theme.oneoffTile.fill
  ctx.fill()
  ctx.strokeStyle = theme.tile.stroke
  ctx.lineWidth = theme.tile.lineWidth
  ctx.stroke()
}
