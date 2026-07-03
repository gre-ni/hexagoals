/**
 * Maps hex coordinates to screen pixels and back.
 * All isometric-look geometry lives here: hexes are laid out flat (pointy-top)
 * and the whole board is squashed vertically by ISO_SQUASH so it reads as a
 * tabletop seen at an angle. Tune the look by changing these constants only.
 */

import { axialRound } from './grid'
import type { Axial } from './grid'

/** Corner radius of a hex in px, before the isometric squash. */
export const HEX_SIZE = 34

/** Vertical squash factor of the isometric projection (1 = flat top-down). */
export const ISO_SQUASH = 0.58

/** Where hex (0,0) sits on the canvas, in px. */
export const MAP_ORIGIN = { x: 140, y: 120 }

const SQRT3 = Math.sqrt(3)

/** Centre of a hex in canvas px (squash already applied), relative to MAP_ORIGIN. */
export function hexToPixel(h: Axial): { x: number; y: number } {
  return {
    x: HEX_SIZE * SQRT3 * (h.q + h.r / 2),
    y: HEX_SIZE * 1.5 * h.r * ISO_SQUASH,
  }
}

/** Inverse of hexToPixel: canvas px (relative to MAP_ORIGIN) to the hex under it. */
export function pixelToHex(x: number, y: number): Axial {
  const uy = y / ISO_SQUASH
  const q = ((SQRT3 / 3) * x - uy / 3) / HEX_SIZE
  const r = ((2 / 3) * uy) / HEX_SIZE
  return axialRound(q, r)
}

/** The six corner points of a hex in canvas px (squash already applied). */
export function hexCorners(h: Axial): { x: number; y: number }[] {
  const cx = HEX_SIZE * SQRT3 * (h.q + h.r / 2)
  const cyUnsquashed = HEX_SIZE * 1.5 * h.r
  const corners = []
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30)
    corners.push({
      x: cx + HEX_SIZE * Math.cos(angle),
      y: (cyUnsquashed + HEX_SIZE * Math.sin(angle)) * ISO_SQUASH,
    })
  }
  return corners
}
