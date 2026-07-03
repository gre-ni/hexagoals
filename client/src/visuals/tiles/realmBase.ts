import { theme } from '../theme'
import { traceHex } from './base'
import type { TileDrawFn } from './base'

/** Realm base tile: the 7-hex home cluster at the map origin. */
export const drawRealmBase: TileDrawFn = (ctx, corners) => {
  traceHex(ctx, corners)
  ctx.fillStyle = theme.baseTile.fill
  ctx.fill()
  ctx.strokeStyle = theme.baseTile.stroke
  ctx.lineWidth = theme.baseTile.lineWidth
  ctx.stroke()
}
