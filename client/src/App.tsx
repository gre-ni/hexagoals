import { useEffect, useState } from 'react'
import NewRealmScreen from './screens/NewRealmScreen'
import RealmScreen from './screens/RealmScreen'
import { api } from './api/client'
import { ui } from './visuals/theme'

type AppState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'no-realm' }
  | { phase: 'realm'; realmId: number }

/** No auth yet: boot straight into the single realm, or offer to create one. */
export default function App() {
  const [state, setState] = useState<AppState>({ phase: 'loading' })

  useEffect(() => {
    api
      .listRealms()
      .then((realms) =>
        setState(
          realms.length > 0
            ? { phase: 'realm', realmId: realms[0].id }
            : { phase: 'no-realm' },
        ),
      )
      .catch(() =>
        setState({ phase: 'error', message: 'Cannot reach the server — is it running on :8000?' }),
      )
  }, [])

  switch (state.phase) {
    case 'loading':
      return <div className={ui.centerScreen}>Loading…</div>
    case 'error':
      return <div className={ui.centerScreen}>{state.message}</div>
    case 'no-realm':
      return (
        <NewRealmScreen
          onCreated={(realm) => setState({ phase: 'realm', realmId: realm.id })}
        />
      )
    case 'realm':
      return <RealmScreen realmId={state.realmId} />
  }
}
