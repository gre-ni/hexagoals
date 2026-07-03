/**
 * Tile variant registry. A skin = a TileDrawFn.
 * To add a variant: create a file next to base.ts and register it here.
 */

import { drawBase } from './base'
import type { TileDrawFn } from './base'

export type { TileDrawFn, TileState } from './base'

export const tileVariants: Record<string, TileDrawFn> = {
  base: drawBase,
}

export const DEFAULT_TILE_VARIANT = 'base'
