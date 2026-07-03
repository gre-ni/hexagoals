import { useCallback, useEffect, useMemo, useState } from 'react'
import HexCanvas from '../map/HexCanvas'
import InlineForm from '../panel/InlineForm'
import ProjectPanel from '../panel/ProjectPanel'
import TaskMenu from '../panel/TaskMenu'
import { api } from '../api/client'
import { computeTiles } from '../map/layout'
import type { Tile } from '../map/layout'
import type { Axial } from '../map/grid'
import { PROJECT_PALETTE, ui } from '../visuals/theme'
import type { Realm, TaskRef } from '../types'

interface RealmScreenProps {
  realmId: number
}

/** Main screen: project/item panel on the left, hex map filling the rest. */
export default function RealmScreen({ realmId }: RealmScreenProps) {
  const [realm, setRealm] = useState<Realm | null>(null)
  const [menuTask, setMenuTask] = useState<TaskRef | null>(null)
  const [pendingCoord, setPendingCoord] = useState<Axial | null>(null)

  const refresh = useCallback(() => {
    api.realmFull(realmId).then(setRealm)
  }, [realmId])

  useEffect(refresh, [refresh])

  const tiles = useMemo(
    () => computeTiles(realm?.projects ?? [], realm?.oneoffs ?? []),
    [realm],
  )

  if (!realm) return <div className={ui.centerScreen}>Loading…</div>

  const apply = (action: Promise<unknown>) => action.then(refresh)

  /** Quick interactions only mark done — un-doing lives in the task menu. */
  const quickDone = (task: TaskRef) => {
    if (task.kind === 'item' && !task.item.done) {
      apply(api.updateItem(task.item.id, { done: true }))
    } else if (task.kind === 'oneoff' && !task.oneoff.done) {
      apply(api.updateOneoff(task.oneoff.id, { done: true }))
    }
  }

  const deleteTask = (task: TaskRef) => {
    setMenuTask(null)
    apply(
      task.kind === 'item' ? api.deleteItem(task.item.id) : api.deleteOneoff(task.oneoff.id),
    )
  }

  const createProject = (name: string) => {
    const color = PROJECT_PALETTE[realm.projects.length % PROJECT_PALETTE.length]
    apply(api.createProject(realm.id, name, color))
  }

  const onTileClick = (tile: Tile) => {
    if (tile.item) quickDone({ kind: 'item', item: tile.item })
    else if (tile.oneoff) quickDone({ kind: 'oneoff', oneoff: tile.oneoff })
  }

  const menuTaskProps = () => {
    if (!menuTask) return null
    if (menuTask.kind === 'oneoff') {
      const { oneoff } = menuTask
      return {
        title: '[One-off] task',
        text: oneoff.text,
        done: !!oneoff.done,
        onRename: (text: string) => {
          setMenuTask(null)
          apply(api.updateOneoff(oneoff.id, { text }))
        },
        onSetDone: (done: boolean) => {
          setMenuTask(null)
          apply(api.updateOneoff(oneoff.id, { done }))
        },
      }
    }
    const { item } = menuTask
    const project = realm.projects.find((p) => p.id === item.project_id)
    const canMove = item.parent_id === null && realm.projects.length > 1
    return {
      title: `[${project?.name}] ${item.parent_id === null ? 'task' : 'subtask'}`,
      text: item.text,
      done: !!item.done,
      projects: canMove ? realm.projects.map(({ id, name }) => ({ id, name })) : undefined,
      currentProjectId: canMove ? item.project_id : undefined,
      onMove: canMove
        ? (projectId: number) => {
            setMenuTask(null)
            apply(api.updateItem(item.id, { project_id: projectId }))
          }
        : undefined,
      onRename: (text: string) => {
        setMenuTask(null)
        apply(api.updateItem(item.id, { text }))
      },
      onSetDone: (done: boolean) => {
        setMenuTask(null)
        apply(api.updateItem(item.id, { done }))
      },
    }
  }

  const menuProps = menuTaskProps()

  return (
    <div className={ui.app}>
      <ProjectPanel
        realm={realm}
        onCreateProject={createProject}
        onCreateItem={(projectId, text, parentId) =>
          apply(api.createItem(projectId, text, parentId))
        }
        onQuickDone={quickDone}
        onOpenTask={setMenuTask}
        onDeleteTask={deleteTask}
      />
      <HexCanvas tiles={tiles} onTileClick={onTileClick} onEmptyClick={setPendingCoord} />
      {menuTask && menuProps && (
        <TaskMenu
          {...menuProps}
          onDelete={() => deleteTask(menuTask)}
          onClose={() => setMenuTask(null)}
        />
      )}
      {pendingCoord && (
        <div className={ui.modalBackdrop} onClick={() => setPendingCoord(null)}>
          <div className={ui.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={ui.modalTitle}>New one-off task on this tile</h3>
            <InlineForm
              placeholder="What needs doing?"
              buttonLabel="Create"
              onSubmit={(text) => {
                const coord = pendingCoord
                setPendingCoord(null)
                apply(api.createOneoff(realm.id, coord.q, coord.r, text))
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
