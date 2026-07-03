/** Max subitems per item — must match SUBITEM_LIMIT in server/app/routes/items.py. */
export const SUBITEM_LIMIT = 10

/** Max projects per realm (12 start slots on the base's distance-2 ring) —
 * must match PROJECT_LIMIT in server/app/routes/projects.py. */
export const PROJECT_LIMIT = 12

export interface Item {
  id: number
  project_id: number
  parent_id: number | null
  text: string
  position: number
  done: number
  /** Present on top-level items returned by /realms/{id}/full. */
  subitems?: Item[]
}

export interface Project {
  id: number
  realm_id: number
  name: string
  color: string
  position: number
  items: Item[]
}

/** A standalone task pinned to a specific hex — the only tiles with stored coordinates. */
export interface Oneoff {
  id: number
  realm_id: number
  q: number
  r: number
  text: string
  done: number
}

export interface Realm {
  id: number
  name: string
  projects: Project[]
  oneoffs: Oneoff[]
}

/** A reference to any task-like thing the task menu can operate on. */
export type TaskRef =
  | { kind: 'item'; item: Item }
  | { kind: 'oneoff'; oneoff: Oneoff }

export interface RealmSummary {
  id: number
  name: string
}
