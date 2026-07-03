/** Pure axial-coordinate hex math (pointy-top). No rendering, no projection. */

export interface Axial {
  q: number
  r: number
}

/** The six neighbour directions: E, NE, NW, W, SW, SE. */
export const DIRECTIONS = {
  E: { q: 1, r: 0 },
  NE: { q: 1, r: -1 },
  NW: { q: 0, r: -1 },
  W: { q: -1, r: 0 },
  SW: { q: -1, r: 1 },
  SE: { q: 0, r: 1 },
} as const satisfies Record<string, Axial>

export function add(a: Axial, b: Axial): Axial {
  return { q: a.q + b.q, r: a.r + b.r }
}

export function axialKey(h: Axial): string {
  return `${h.q},${h.r}`
}

/** Round fractional axial coordinates to the nearest hex (via cube rounding). */
export function axialRound(q: number, r: number): Axial {
  const s = -q - r
  let rq = Math.round(q)
  let rr = Math.round(r)
  const rs = Math.round(s)
  const dq = Math.abs(rq - q)
  const dr = Math.abs(rr - r)
  const ds = Math.abs(rs - s)
  if (dq > dr && dq > ds) {
    rq = -rr - rs
  } else if (dr > ds) {
    rr = -rq - rs
  }
  return { q: rq, r: rr }
}
