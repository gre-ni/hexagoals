import InlineForm from '../panel/InlineForm'
import { api } from '../api/client'
import { ui } from '../visuals/theme'
import type { RealmSummary } from '../types'

interface NewRealmScreenProps {
  onCreated: (realm: RealmSummary) => void
}

export default function NewRealmScreen({ onCreated }: NewRealmScreenProps) {
  return (
    <div className={ui.centerScreen}>
      <h1 className={ui.panelTitle}>Start a new realm</h1>
      <InlineForm
        placeholder="Realm name"
        buttonLabel="Create"
        onSubmit={(name) => api.createRealm(name).then(onCreated)}
      />
    </div>
  )
}
