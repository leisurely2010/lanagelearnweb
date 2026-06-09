import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'

type DbMode = 'local' | 'online'

interface DatabaseContextType {
  dbMode: DbMode
  isOnlineAvailable: boolean
  checking: boolean
  switching: boolean
  switchDbMode: (mode: DbMode) => Promise<void>
  checkOnlineStatus: () => Promise<void>
}

const DatabaseContext = createContext<DatabaseContextType>({
  dbMode: 'online',
  isOnlineAvailable: true,
  checking: false,
  switching: false,
  switchDbMode: async () => {},
  checkOnlineStatus: async () => {},
})

function getInitialDbMode(): DbMode {
  if (typeof document === 'undefined') return 'online'
  const match = document.cookie.match(/(?:^|;\s*)db_mode=([^;]*)/)
  if (match && (match[1] === 'local' || match[1] === 'online')) {
    return match[1] as DbMode
  }
  return 'online'
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [dbMode, setDbMode] = useState<DbMode>(getInitialDbMode)
  const [isOnlineAvailable, setIsOnlineAvailable] = useState(true)
  const [checking, setChecking] = useState(false)
  const [switching, setSwitching] = useState(false)

  const checkOnlineStatus = useCallback(async () => {
    setChecking(true)
    try {
      const res = await fetch('/api/database/status')
      const data = await res.json()
      setIsOnlineAvailable(data.online)
    } catch {
      setIsOnlineAvailable(false)
    } finally {
      setChecking(false)
    }
  }, [])

  const switchDbMode = useCallback(async (mode: DbMode) => {
    setSwitching(true)
    try {
      const res = await fetch('/api/database/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      })
      const data = await res.json()
      setDbMode(mode)

      if (data.reloginRequired) {
        await signOut({ redirect: false })
        window.location.href = '/auth/login'
      }
    } catch (err) {
      console.error('Failed to switch database mode:', err)
    } finally {
      setSwitching(false)
    }
  }, [])

  useEffect(() => {
    checkOnlineStatus()
  }, [checkOnlineStatus])

  return (
    <DatabaseContext.Provider
      value={{ dbMode, isOnlineAvailable, checking, switching, switchDbMode, checkOnlineStatus }}
    >
      {children}
    </DatabaseContext.Provider>
  )
}

export function useDatabase() {
  return useContext(DatabaseContext)
}
