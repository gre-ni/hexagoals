import { useCallback, useEffect, useMemo, useState } from 'react'
import HexCanvas from '../map/HexCanvas'
import ProjectPanel from '../panel/ProjectPanel'
import { api } from '../api/client'
import { computeTiles } from '../map/layout'
import { ui } from '../visuals/theme'
import type { Item, Realm } from '../types'

interface RealmScreenProps {
  realmId: number
}

/** Main screen: project/list panel on the left, hex map filling the rest. */
export default function RealmScreen({ realmId }: RealmScreenProps) {
  const [realm, setRealm] = useState<Realm | null>(null)

  const refresh = useCallback(() => {
    api.realmFull(realmId).then(setRealm)
  }, [realmId])

  useEffect(refresh, [refresh])

  const tiles = useMemo(
    () => computeTiles(realm?.projects ?? []),
    [realm],
  )

  if (!realm) return <div className={ui.centerScreen}>Loading…</div>

  const toggle = (item: Item) =>
    api.setItemDone(item.id, !item.done).then(refresh)

  return (
    <div className={ui.app}>
      <ProjectPanel
        realm={realm}
        onCreateProject={(name) => api.createProject(realm.id, name).then(refresh)}
        onCreateList={(projectId, name) => api.createList(projectId, name).then(refresh)}
        onCreateItem={(listId, text) => api.createItem(listId, text).then(refresh)}
        onToggle={toggle}
      />
      <HexCanvas tiles={tiles} onToggle={toggle} />
    </div>
  )
}
