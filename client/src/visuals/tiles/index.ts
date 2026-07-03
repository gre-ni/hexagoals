/**
 * Tile variant registry. A skin = a TileDrawFn.
 * To add a variant: create a file next to base.ts and register it here.
 */

import { drawBase } from './base'
import { drawOneoff } from './oneoff'
import { drawRealmBase } from './realmBase'
import { drawSetup } from './setup'
import type { TileDrawFn } from './base'

export type { TileDrawFn, TileState } from './base'

export const tileVariants: Record<string, TileDrawFn> = {
  base: drawBase,
  realmBase: drawRealmBase,
  setup: drawSetup,
  oneoff: drawOneoff,
}

/** Variant used for todo-item tiles. */
export const DEFAULT_TILE_VARIANT = 'base'

/** Variant used for the realm base cluster. */
export const BASE_TILE_VARIANT = 'realmBase'

/** Variant used for project setup tiles. */
export const SETUP_TILE_VARIANT = 'setup'

/** Variant used for one-off task tiles. */
export const ONEOFF_TILE_VARIANT = 'oneoff'
