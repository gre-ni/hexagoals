import { useState } from 'react'
import { ui } from '../visuals/theme'

interface TaskMenuProps {
  title: string
  text: string
  done: boolean
  /** Present only when the task can move between projects (top-level items). */
  projects?: { id: number; name: string }[]
  currentProjectId?: number
  onRename: (text: string) => void
  onMove?: (projectId: number) => void
  onSetDone: (done: boolean) => void
  onDelete: () => void
  onClose: () => void
}

/** Small modal window with all ways to interact with a task. */
export default function TaskMenu({
  title,
  text,
  done,
  projects,
  currentProjectId,
  onRename,
  onMove,
  onSetDone,
  onDelete,
  onClose,
}: TaskMenuProps) {
  const [draft, setDraft] = useState(text)

  return (
    <div className={ui.modalBackdrop} onClick={onClose}>
      <div className={ui.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={ui.modalTitle}>{title}</h3>
        <form
          className={ui.form}
          onSubmit={(e) => {
            e.preventDefault()
            const trimmed = draft.trim()
            if (trimmed && trimmed !== text) onRename(trimmed)
          }}
        >
          <input className={ui.input} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className={ui.button} type="submit">
            Rename
          </button>
        </form>
        {projects && onMove && (
          <select
            className={ui.select}
            value={currentProjectId}
            onChange={(e) => onMove(Number(e.target.value))}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        )}
        <button className={ui.menuButton} type="button" onClick={() => onSetDone(!done)}>
          {done ? 'Mark undone' : 'Mark done'}
        </button>
        <button className={ui.menuButton} type="button" onClick={onDelete}>
          Delete
        </button>
        <button className={ui.menuButton} type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
