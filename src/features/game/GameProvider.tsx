import { useEffect, useReducer, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { GameContext } from './context'
import { emptyState, readState, writeState } from './persistence'
import { gameReducer } from './reducer'

const storage = () => window.localStorage

export function GameProvider({ children }: PropsWithChildren) {
  const [initial] = useState(() => readState(storage, Date.now()))
  const [state, dispatch] = useReducer(gameReducer, initial.data)
  const [issue, setIssue] = useState<typeof initial.issue | 'deletion'>(initial.issue)
  const lastAttempt = useRef(state)

  useEffect(() => {
    if (lastAttempt.current === state) return
    lastAttempt.current = state
    if (state.session || state.draftConfig) {
      setIssue(writeState(storage, state) ? null : 'storage')
    }
  }, [state])

  function clearLocalData() {
    if (!writeState(storage, emptyState())) {
      setIssue('deletion')
      return false
    }
    dispatch({ type: 'clear' })
    setIssue(null)
    return true
  }

  return <GameContext.Provider value={{ state, dispatch, issue, clearLocalData }}>{children}</GameContext.Provider>
}
