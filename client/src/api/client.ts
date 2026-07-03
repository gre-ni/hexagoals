import type { Item, Oneoff, Project, Realm, RealmSummary } from '../types'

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
  createProject: (realm_id: number, name: string, color: string) =>
    request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify({ realm_id, name, color }),
    }),
  createItem: (project_id: number, text: string, parent_id?: number) =>
    request<Item>('/items', {
      method: 'POST',
      body: JSON.stringify({ project_id, text, parent_id: parent_id ?? null }),
    }),
  updateItem: (itemId: number, patch: { done?: boolean; text?: string; project_id?: number }) =>
    request<Item>(`/items/${itemId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteItem: (itemId: number) =>
    fetch(`${API_BASE}/items/${itemId}`, { method: 'DELETE' }),
  createOneoff: (realm_id: number, q: number, r: number, text: string) =>
    request<Oneoff>('/oneoffs', {
      method: 'POST',
      body: JSON.stringify({ realm_id, q, r, text }),
    }),
  updateOneoff: (oneoffId: number, patch: { done?: boolean; text?: string }) =>
    request<Oneoff>(`/oneoffs/${oneoffId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteOneoff: (oneoffId: number) =>
    fetch(`${API_BASE}/oneoffs/${oneoffId}`, { method: 'DELETE' }),
}
