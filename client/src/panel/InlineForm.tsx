import { useState } from 'react'
import { ui } from '../visuals/theme'

interface InlineFormProps {
  placeholder: string
  buttonLabel?: string
  onSubmit: (value: string) => void
}

/** One-line input + button used for every create action in the panel. */
export default function InlineForm({ placeholder, buttonLabel = '+', onSubmit }: InlineFormProps) {
  const [value, setValue] = useState('')

  return (
    <form
      className={ui.form}
      onSubmit={(e) => {
        e.preventDefault()
        const trimmed = value.trim()
        if (!trimmed) return
        onSubmit(trimmed)
        setValue('')
      }}
    >
      <input
        className={ui.input}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className={ui.button} type="submit">
        {buttonLabel}
      </button>
    </form>
  )
}
