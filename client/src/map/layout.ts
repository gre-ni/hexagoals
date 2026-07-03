/**
 * Procedural, deterministic mapping from todo data to map tiles — no stored
 * coordinates. The realm base is a 7-hex cluster at the origin. Each project
 * path starts on the ring at distance 2 (12 slots → 12 projects max), spread
 * around the base so consecutive projects land far apart, opens with
 * SETUP_TILE_COUNT non-item "project setup" tiles, then walks outward with
 * one tile per top-level item. Small subitem groups (≤ SUBITEM_CLUSTER_MAX)
 * cluster next to their parent tile; larger groups branch off sideways.
 *
 * Placement is greedy against an occupancy set, so the layout responds to
 * its surroundings, and the whole start ring stays reserved: nothing but a
 * project's own start tile may ever sit on it. Same data in → same map out.
 */

import { DIRECTIONS, add, axialKey } from './grid'
import type { Axial } from './grid'
import type { Item, Oneoff, Project } from '../types'

/** Clockwise direction ring, so direction arithmetic can rotate by index. */
const DIR_RING: Axial[] = [
  DIRECTIONS.E,
  DIRECTIONS.SE,
  DIRECTIONS.SW,
  DIRECTIONS.W,
  DIRECTIONS.NW,
  DIRECTIONS.NE,
]
const dir = (i: number): Axial => DIR_RING[((i % 6) + 6) % 6]

/** The realm base: centre hex plus its full ring. */
export const BASE_CLUSTER: Axial[] = [{ q: 0, r: 0 }, ...DIR_RING]

/** Non-item "project setup" tiles opening every project path. */
export const SETUP_TILE_COUNT = 1

/** Subitem groups up to this size cluster next to the parent; larger groups branch. */
const SUBITEM_CLUSTER_MAX = 2

/** All hexes on the ring at `radius` from the origin, walked from the E corner. */
function ringCoords(radius: number): Axial[] {
  const coords: Axial[] = []
  let cur: Axial = { q: radius, r: 0 }
  for (let side = 0; side < 6; side++) {
    for (let step = 0; step < radius; step++) {
      coords.push(cur)
      cur = add(cur, dir(side + 2))
    }
  }
  return coords
}

/** The 12 project start slots — reserved: only start tiles may occupy them. */
const START_RING = ringCoords(2)
const START_RING_KEYS = new Set(START_RING.map(axialKey))

/** True for hexes on the reserved start ring (no one-offs allowed there). */
export const isStartSlot = (c: Axial) => START_RING_KEYS.has(axialKey(c))

/**
 * One-offs exist to claim the gaps the paths leave behind, so a valid spot is
 * an empty, non-reserved hex adjacent to at least one already-claimed tile
 * (path, setup or another one-off) — territory only grows from its edges.
 */
export function canPlaceOneoff(coord: Axial, tiles: Map<string, Tile>): boolean {
  if (tiles.has(axialKey(coord)) || isStartSlot(coord)) return false
  return DIR_RING.some((d) => tiles.has(axialKey(add(coord, d))))
}

/** 5 is coprime with 12, so consecutive projects land far apart on the ring. */
const slotFor = (position: number) => START_RING[(position * 5) % START_RING.length]

/** Flat (unprojected) direction of a hex from the origin, for angle math. */
const flat = (h: Axial) => ({ x: h.q + h.r / 2, y: (Math.sqrt(3) / 2) * h.r })

/** The DIR_RING index pointing most nearly away from the base at `slot`. */
function outwardDir(slot: Axial): number {
  const v = flat(slot)
  let best = 0
  let bestDot = -Infinity
  DIR_RING.forEach((d, i) => {
    const f = flat(d)
    const dot = v.x * f.x + v.y * f.y
    if (dot > bestDot) {
      bestDot = dot
      best = i
    }
  })
  return best
}

export interface Tile {
  coord: Axial
  kind: 'base' | 'setup' | 'item' | 'oneoff'
  item?: Item
  oneoff?: Oneoff
  color?: string
  projectName?: string
}

const WOBBLE = [0, 1, 0, -1]

export function computeTiles(projects: Project[], oneoffs: Oneoff[]): Map<string, Tile> {
  const tiles = new Map<string, Tile>()
  const occupy = (tile: Tile) => tiles.set(axialKey(tile.coord), tile)
  // the start ring is reserved even when empty, so future projects fit
  const isFree = (c: Axial) =>
    !tiles.has(axialKey(c)) && !START_RING_KEYS.has(axialKey(c))

  /** Next path step from `cur`: prefer the wobble, turn sideways when blocked,
   * never step backwards; when fully boxed in, jump ahead along `di`. */
  const nextFree = (cur: Axial, di: number, step: number): Axial => {
    const prefs = [di + WOBBLE[step % 4], di, di + 1, di - 1, di + 2, di - 2]
    let next = prefs.map((p) => add(cur, dir(p))).find(isFree)
    if (!next) {
      next = add(cur, dir(di))
      while (!isFree(next)) next = add(next, dir(di))
    }
    return next
  }

  for (const coord of BASE_CLUSTER) occupy({ coord, kind: 'base' })

  // One-offs sit at their stored coordinates; paths generate around them.
  for (const oneoff of oneoffs) {
    occupy({ coord: { q: oneoff.q, r: oneoff.r }, kind: 'oneoff', oneoff })
  }

  const itemCoords = new Map<number, Axial>()

  // Pass 1 — one path per project: setup tile(s) first, then the items.
  for (const project of projects) {
    const slot = slotFor(project.position)
    const di = outwardDir(slot)
    let cur = slot // own start slot is exempt from the ring reservation
    while (tiles.has(axialKey(cur))) cur = add(cur, dir(di))
    const entries: { kind: 'setup' | 'item'; item?: Item }[] = [
      ...Array.from({ length: SETUP_TILE_COUNT }, () => ({ kind: 'setup' as const })),
      ...project.items.map((item) => ({ kind: 'item' as const, item })),
    ]
    entries.forEach((entry, i) => {
      occupy({
        coord: cur,
        kind: entry.kind,
        item: entry.item,
        color: project.color,
        projectName: project.name,
      })
      if (entry.item) itemCoords.set(entry.item.id, cur)
      if (i < entries.length - 1) cur = nextFree(cur, di, i)
    })
  }

  // Pass 2 — subitems: small groups cluster, larger groups branch sideways.
  // Runs after all main paths so placement adapts to the space that is left.
  for (const project of projects) {
    const di = outwardDir(slotFor(project.position))
    for (const item of project.items) {
      const parent = itemCoords.get(item.id)
      const subs = item.subitems ?? []
      if (!parent || subs.length === 0) continue
      const place = (sub: Item, coord: Axial) => {
        occupy({
          coord,
          kind: 'item',
          item: sub,
          color: project.color,
          projectName: project.name,
        })
        itemCoords.set(sub.id, coord)
      }
      if (subs.length <= SUBITEM_CLUSTER_MAX) {
        let last = parent
        for (const sub of subs) {
          let spot =
            DIR_RING.map((d) => add(parent, d)).find(isFree) ??
            DIR_RING.map((d) => add(last, d)).find(isFree)
          if (!spot) {
            spot = add(last, dir(di))
            while (!isFree(spot)) spot = add(spot, dir(di))
          }
          place(sub, spot)
          last = spot
        }
      } else {
        // branch as a subtle parallel lane: one sideways step off the path
        // (side alternates per item), then walk along the path direction
        const side = item.position % 2 === 0 ? 2 : -2
        let cur = nextFree(parent, di + side, 0)
        subs.forEach((sub, i) => {
          if (i > 0) cur = nextFree(cur, di, i - 1)
          place(sub, cur)
        })
      }
    }
  }

  return tiles
}
