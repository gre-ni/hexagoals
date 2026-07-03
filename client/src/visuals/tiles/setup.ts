import { lighten, theme } from '../theme'
import { traceHex } from './base'
import type { TileDrawFn } from './base'

/** Project setup tile: washed-out project colour with a dashed edge —
 * part of the path, but not a task (will hold the project motivation). */
export const drawSetup: TileDrawFn = (ctx, corners, state) => {
  traceHex(ctx, corners)
  ctx.fillStyle = state.color
    ? lighten(state.color, theme.setupTile.lightenAmount)
    : theme.tile.openFill
  ctx.fill()
  ctx.strokeStyle = theme.tile.stroke
  ctx.lineWidth = theme.tile.lineWidth
  ctx.setLineDash([...theme.setupTile.dash])
  ctx.stroke()
  ctx.setLineDash([])
}
