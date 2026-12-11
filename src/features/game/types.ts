import type { Category, Mode } from '../../data/catalog'

export type Card = {
  id: string
  category: Category
  mode: Mode
  title: string
  instructions: string
  durationSeconds: number
  reflection: string
}

export type Player = { id: string; name: string }
export type GameConfig = {
  players: Player[]
  categories: Category[]
  modes: Mode[]
  cardCount: number
}
export type OutcomeStatus = 'completed' | 'skipped'
export type CardOutcome = { cardId: string; playerId: string; status: OutcomeStatus }
export type TimerState =
  | { status: 'idle' | 'paused' | 'expired'; remainingMs: number; deadlineAt: null }
  | { status: 'running'; remainingMs: number; deadlineAt: number }

export type GameSession = {
  id: string
  status: 'playing' | 'finished'
  config: GameConfig
  deckIds: string[]
  outcomes: CardOutcome[]
  currentIndex: number
  timer: TimerState
  startedAt: number
  finishedAt: number | null
  reflection: string
}

export type StoredState = { version: 1; session: GameSession | null; draftConfig?: GameConfig }
