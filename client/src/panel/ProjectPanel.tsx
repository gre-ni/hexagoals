import InlineForm from './InlineForm'
import TaskRow from './TaskRow'
import { theme, ui } from '../visuals/theme'
import { PROJECT_LIMIT, SUBITEM_LIMIT } from '../types'
import type { Realm, TaskRef } from '../types'

interface ProjectPanelProps {
  realm: Realm
  onCreateProject: (name: string) => void
  onCreateItem: (projectId: number, text: string, parentId?: number) => void
  onQuickDone: (task: TaskRef) => void
  onOpenTask: (task: TaskRef) => void
  onDeleteTask: (task: TaskRef) => void
}

export default function ProjectPanel({
  realm,
  onCreateProject,
  onCreateItem,
  onQuickDone,
  onOpenTask,
  onDeleteTask,
}: ProjectPanelProps) {
  return (
    <aside className={ui.panel}>
      <h1 className={ui.panelTitle}>{realm.name}</h1>
      {realm.projects.map((project) => (
        <section key={project.id} className={ui.project}>
          <h2 className={ui.projectHeader}>
            <span className={ui.colorTag} style={{ backgroundColor: project.color }} />
            {project.name}
          </h2>
          {project.items.map((item) => (
            <div key={item.id} className={ui.itemBlock}>
              <TaskRow
                text={item.text}
                done={!!item.done}
                className={ui.item}
                onQuickDone={() => onQuickDone({ kind: 'item', item })}
                onOpen={() => onOpenTask({ kind: 'item', item })}
                onDelete={() => onDeleteTask({ kind: 'item', item })}
              />
              {(item.subitems ?? []).map((sub) => (
                <TaskRow
                  key={sub.id}
                  text={sub.text}
                  done={!!sub.done}
                  className={ui.subitem}
                  onQuickDone={() => onQuickDone({ kind: 'item', item: sub })}
                  onOpen={() => onOpenTask({ kind: 'item', item: sub })}
                  onDelete={() => onDeleteTask({ kind: 'item', item: sub })}
                />
              ))}
              {(item.subitems?.length ?? 0) < SUBITEM_LIMIT && (
                <div className={ui.subForm}>
                  <InlineForm
                    placeholder="New subitem"
                    onSubmit={(text) => onCreateItem(project.id, text, item.id)}
                  />
                </div>
              )}
            </div>
          ))}
          <div className={ui.itemBlock}>
            <InlineForm
              placeholder="New item"
              onSubmit={(text) => onCreateItem(project.id, text)}
            />
          </div>
        </section>
      ))}
      {realm.oneoffs.length > 0 && (
        <section className={ui.project}>
          <h2 className={ui.projectHeader}>
            <span className={ui.colorTag} style={{ backgroundColor: theme.oneoffTile.fill }} />
            One-off tasks
          </h2>
          <div className={ui.itemBlock}>
            {realm.oneoffs.map((oneoff) => (
              <TaskRow
                key={oneoff.id}
                text={oneoff.text}
                done={!!oneoff.done}
                className={ui.item}
                onQuickDone={() => onQuickDone({ kind: 'oneoff', oneoff })}
                onOpen={() => onOpenTask({ kind: 'oneoff', oneoff })}
                onDelete={() => onDeleteTask({ kind: 'oneoff', oneoff })}
              />
            ))}
          </div>
        </section>
      )}
      {realm.projects.length < PROJECT_LIMIT && (
        <InlineForm placeholder="New project" onSubmit={onCreateProject} />
      )}
    </aside>
  )
}
