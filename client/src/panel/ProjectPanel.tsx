import InlineForm from './InlineForm'
import { ui } from '../visuals/theme'
import type { Item, Realm } from '../types'

interface ProjectPanelProps {
  realm: Realm
  onCreateProject: (name: string) => void
  onCreateList: (projectId: number, name: string) => void
  onCreateItem: (listId: number, text: string) => void
  onToggle: (item: Item) => void
}

export default function ProjectPanel({
  realm,
  onCreateProject,
  onCreateList,
  onCreateItem,
  onToggle,
}: ProjectPanelProps) {
  return (
    <aside className={ui.panel}>
      <h1 className={ui.panelTitle}>{realm.name}</h1>
      {realm.projects.map((project) => (
        <section key={project.id} className={ui.project}>
          <h2 className={ui.projectName}>{project.name}</h2>
          {project.lists.map((list) => (
            <div key={list.id} className={ui.list}>
              <h3 className={ui.listName}>{list.name}</h3>
              {list.items.map((item) => (
                <label key={item.id} className={`${ui.item} ${item.done ? ui.itemDone : ''}`}>
                  <input
                    type="checkbox"
                    checked={!!item.done}
                    onChange={() => onToggle(item)}
                  />
                  {item.text}
                </label>
              ))}
              <InlineForm
                placeholder="New item"
                onSubmit={(text) => onCreateItem(list.id, text)}
              />
            </div>
          ))}
          <div className={ui.list}>
            <InlineForm
              placeholder="New list"
              onSubmit={(name) => onCreateList(project.id, name)}
            />
          </div>
        </section>
      ))}
      <InlineForm placeholder="New project" onSubmit={onCreateProject} />
    </aside>
  )
}
