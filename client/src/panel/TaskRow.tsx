import { ui } from '../visuals/theme'

interface TaskRowProps {
  text: string
  done: boolean
  /** ui.item or ui.subitem — controls indentation. */
  className: string
  /** Quick shortcut: can only mark done. Un-doing lives in the task menu. */
  onQuickDone: () => void
  /** Opens the task menu. */
  onOpen: () => void
  onDelete: () => void
}

/** One task line in the panel: checkbox shortcut, clickable text, hover "×". */
export default function TaskRow({
  text,
  done,
  className,
  onQuickDone,
  onOpen,
  onDelete,
}: TaskRowProps) {
  return (
    <div className={className}>
      <input
        type="checkbox"
        checked={done}
        disabled={done}
        onChange={() => onQuickDone()}
      />
      <button
        type="button"
        className={`${ui.taskText} ${done ? ui.itemDone : ''}`}
        onClick={onOpen}
      >
        {text}
      </button>
      <button type="button" className={ui.deleteX} aria-label="Delete task" onClick={onDelete}>
        ×
      </button>
    </div>
  )
}
