import type { Item, Project, Realm, RealmSummary, TodoList } from '../types'

const API_BASE = 'http://localhost:8000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API_BASE + path, {
    headers: { 'content-type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    throw new Error(`API ${init?.method ?? 'GET'} ${path} failed: ${res.status}`)
  }
  return res.json()
}

export const api = {
  listRealms: () => request<RealmSummary[]>('/realms'),
  createRealm: (name: string) =>
    request<RealmSummary>('/realms', { method: 'POST', body: JSON.stringify({ name }) }),
  realmFull: (realmId: number) => request<Realm>(`/realms/${realmId}/full`),
  createProject: (realm_id: number, name: string) =>
    request<Project>('/projects', { method: 'POST', body: JSON.stringify({ realm_id, name }) }),
  createList: (project_id: number, name: string) =>
    request<TodoList>('/lists', { method: 'POST', body: JSON.stringify({ project_id, name }) }),
  createItem: (list_id: number, text: string) =>
    request<Item>('/items', { method: 'POST', body: JSON.stringify({ list_id, text }) }),
  setItemDone: (itemId: number, done: boolean) =>
    request<Item>(`/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ done }) }),
}
