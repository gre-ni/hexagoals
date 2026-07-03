/**
 * Deterministic mapping from todo data to map tiles — no stored coordinates.
 * project.position → the map section the project occupies;
 * list.position    → where that list's path starts inside the section;
 * item.position    → the tile along the path.
 * This whole strategy is meant to be swappable: only RealmScreen consumes it.
 */

import { DIRECTIONS, add, axialKey } from './grid'
import type { Axial } from './grid'
import type { Item, Project } from '../types'

/** Project sections are placed on a coarse grid, SECTIONS_PER_ROW wide. */
const SECTIONS_PER_ROW = 3
const SECTION_WIDTH = 14 // hexes between section origins, horizontally
const SECTION_HEIGHT = 10 // hexes between section origins, vertically

/** Origin hex of a project's map section. */
export function projectOrigin(projectPosition: number): Axial {
  const col = projectPosition % SECTIONS_PER_ROW
  const row = Math.floor(projectPosition / SECTIONS_PER_ROW)
  // -row * SECTION_HEIGHT / 2 compensates the axial slant so sections align vertically
  return {
    q: col * SECTION_WIDTH - Math.round((row * SECTION_HEIGHT) / 2),
    r: row * SECTION_HEIGHT,
  }
}

/**
 * Tile coordinates for one list's path: starts two rows down per list and
 * meanders east with an E, SE, E, NE wobble, so each path stays inside its
 * own pair of rows and paths never collide.
 */
export function listPath(listPosition: number, itemCount: number, origin: Axial): Axial[] {
  const wobble = [DIRECTIONS.E, DIRECTIONS.SE, DIRECTIONS.E, DIRECTIONS.NE]
  // -listPosition on q compensates the axial slant of the +2 rows per list
  let current = add(origin, { q: -listPosition, r: listPosition * 2 })
  const coords: Axial[] = [current]
  for (let i = 1; i < itemCount; i++) {
    current = add(current, wobble[(i - 1) % wobble.length])
    coords.push(current)
  }
  return coords
}

export interface Tile {
  coord: Axial
  item: Item
}

/** Every tile on the map, keyed by axial coordinate ("q,r"). */
export function computeTiles(projects: Project[]): Map<string, Tile> {
  const tiles = new Map<string, Tile>()
  for (const project of projects) {
    const origin = projectOrigin(project.position)
    for (const list of project.lists) {
      const coords = listPath(list.position, list.items.length, origin)
      list.items.forEach((item, i) => {
        tiles.set(axialKey(coords[i]), { coord: coords[i], item })
      })
    }
  }
  return tiles
}
