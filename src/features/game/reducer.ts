import { currentCard, finishSession, MAX_REFLECTION_LENGTH, resolveCard } from './engine'
import { emptyState } from './persistence'
import { updateTimer } from './timer'
import type { TimerAction } from './timer'
import type { GameConfig, GameSession, OutcomeStatus, StoredState } from './types'

export type GameAction =
  | { type: 'draft'; config: GameConfig }
  | { type: 'discard'; config: GameConfig }
  | { type: 'begin'; session: GameSession }
  | { type: 'clear' }
  | { type: 'finish'; sessionId: string; now: number }
  | { type: 'resolve'; sessionId: string; cardId: string; status: OutcomeStatus; now: number }
  | { type: 'timer'; sessionId: string; cardId: string; action: TimerAction; now: number }
  | { type: 'reflection'; sessionId: string; text: string }

export function gameReducer(state: StoredState, event: GameAction): StoredState {
  switch (event.type) {
    case 'draft': return { ...state, draftConfig: event.config }
    case 'discard': return { ...emptyState(), draftConfig: event.config }
    case 'begin': return { ...emptyState(), session: event.session }
    case 'clear': return emptyState()
  }

  const session = state.session
  if (!session || session.id !== event.sessionId) return state

  switch (event.type) {
    case 'finish':
      return session.status === 'playing' ? { ...state, session: finishSession(session, event.now) } : state
    case 'resolve': {
      const next = resolveCard(session, event.cardId, event.status, event.now)
      return next === session ? state : { ...state, session: next }
    }
    case 'timer': {
      const card = currentCard(session)
      if (!card || card.id !== event.cardId) return state
      const timer = updateTimer(session.timer, event.action, card.durationSeconds, event.now)
      return timer === session.timer ? state : { ...state, session: { ...session, timer } }
    }
    case 'reflection':
      return session.status === 'finished'
        ? { ...state, session: { ...session, reflection: event.text.slice(0, MAX_REFLECTION_LENGTH) } }
        : state
  }
}
