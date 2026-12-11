import { createContext, useContext } from 'react'
import type { Dispatch } from 'react'
import type { ReadResult } from './persistence'
import type { GameAction } from './reducer'
import type { StoredState } from './types'

export const GameContext = createContext<{
  state: StoredState
  dispatch: Dispatch<GameAction>
  issue: ReadResult['issue'] | 'deletion'
  clearLocalData: () => boolean
} | null>(null)

export function useGame() {
  const game = useContext(GameContext)
  if (!game) throw new Error('GameProvider no está disponible.')
  return game
}
