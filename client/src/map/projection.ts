/**
 * Maps hex coordinates to screen pixels and back.
 * All view geometry lives here: hexes are laid out flat (pointy-top), the
 * whole board is rotated by GRID_ROTATION so the front hex edge isn't a
 * straight horizontal line, then squashed vertically by ISO_SQUASH so it
 * reads as a tabletop seen at an angle. Tune the look with these constants.
 */

import { axialRound } from './grid'
import type { Axial } from './grid'

/** Corner radius of a hex in px, before rotation and squash. */
export const HEX_SIZE = 34

/** Vertical squash factor of the isometric projection (1 = flat top-down). */
export const ISO_SQUASH = 0.58

/** Grid rotation in radians (0 = front edges perfectly horizontal). */
export const GRID_ROTATION = (15 * Math.PI) / 180

const SQRT3 = Math.sqrt(3)
const COS = Math.cos(GRID_ROTATION)
const SIN = Math.sin(GRID_ROTATION)

/** Hex centre in flat (unrotated, unsquashed) world coordinates. */
function flatCenter(h: Axial): { x: number; y: number } {
  return { x: HEX_SIZE * SQRT3 * (h.q + h.r / 2), y: HEX_SIZE * 1.5 * h.r }
}

/** flat coords → view coords: rotate, then squash. */
function project(x: number, y: number): { x: number; y: number } {
  return { x: x * COS - y * SIN, y: (x * SIN + y * COS) * ISO_SQUASH }
}

/** Centre of a hex in world px (rotation + squash applied). */
export function hexToPixel(h: Axial): { x: number; y: number } {
  const flat = flatCenter(h)
  return project(flat.x, flat.y)
}

/** Inverse of hexToPixel without rounding — fractional axial coordinates. */
export function pixelToFractionalAxial(x: number, y: number): { q: number; r: number } {
  const uy = y / ISO_SQUASH
  const fx = x * COS + uy * SIN
  const fy = -x * SIN + uy * COS
  return {
    q: ((SQRT3 / 3) * fx - fy / 3) / HEX_SIZE,
    r: ((2 / 3) * fy) / HEX_SIZE,
  }
}

/** World px → the hex under that point. */
export function pixelToHex(x: number, y: number): Axial {
  const frac = pixelToFractionalAxial(x, y)
  return axialRound(frac.q, frac.r)
}

/** The six corner points of a hex in world px (rotation + squash applied). */
export function hexCorners(h: Axial): { x: number; y: number }[] {
  const flat = flatCenter(h)
  const corners = []
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30)
    corners.push(
      project(flat.x + HEX_SIZE * Math.cos(angle), flat.y + HEX_SIZE * Math.sin(angle)),
    )
  }
  return corners
}
