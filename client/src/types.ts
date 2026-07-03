export interface Item {
  id: number
  list_id: number
  text: string
  position: number
  done: number
}

export interface TodoList {
  id: number
  project_id: number
  name: string
  position: number
  items: Item[]
}

export interface Project {
  id: number
  realm_id: number
  name: string
  position: number
  lists: TodoList[]
}

export interface Realm {
  id: number
  name: string
  projects: Project[]
}

export interface RealmSummary {
  id: number
  name: string
}
