import { cardsById } from '../../data/cards'
import { isCategory, isMode } from '../../data/catalog'
import { cardCountOptions, filterCards, MAX_PLAYERS, MAX_REFLECTION_LENGTH, MIN_PLAYERS, playerAt, playerNameErrors } from './engine'
import { reconcileTimer } from './timer'
import type { GameConfig, GameSession, Player, StoredState } from './types'

export const STORAGE_KEY = 'conecta:v1'
export type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export type ReadResult = { data: StoredState; issue: 'recovery' | 'storage' | null }

export function emptyState(): StoredState {
  return { version: 1, session: null }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isPlayer(value: unknown): value is Player {
  return isRecord(value) && isId(value.id) && typeof value.name === 'string'
}

function isConfig(value: unknown, draft = false): value is GameConfig {
  if (
    !isRecord(value) || !Array.isArray(value.players) || !value.players.every(isPlayer) ||
    !Array.isArray(value.categories) || !value.categories.every(isCategory) ||
    !Array.isArray(value.modes) || !value.modes.every(isMode) ||
    value.players.length > MAX_PLAYERS ||
    new Set(value.players.map(({ id }) => id)).size !== value.players.length ||
    new Set(value.categories).size !== value.categories.length ||
    new Set(value.modes).size !== value.modes.length
  ) return false

  const available = filterCards({ categories: value.categories, modes: value.modes })
  const options = cardCountOptions(available.length)
  const validCount = options.some(({ value: count }) => count === value.cardCount)

  if (draft) return validCount || (options.length === 0 && value.cardCount === 0)
  return validCount && value.players.length >= MIN_PLAYERS &&
    value.players.every(({ name }) => name === name.trim()) &&
    Object.keys(playerNameErrors(value.players)).length === 0
}

function isTimer(value: unknown, durationMs: number, playing: boolean): boolean {
  if (!isRecord(value) || !isTimestamp(value.remainingMs) || value.remainingMs > durationMs) return false
  if (value.status === 'idle') return value.deadlineAt === null && value.remainingMs === durationMs
  if (!playing) return false

  switch (value.status) {
    case 'running':
      return isTimestamp(value.deadlineAt) && value.deadlineAt >= value.remainingMs && value.remainingMs > 0
    case 'paused':
      return value.deadlineAt === null && value.remainingMs > 0
    case 'expired':
      return value.deadlineAt === null && value.remainingMs === 0
    default:
      return false
  }
}

function isSession(value: unknown): value is GameSession {
  if (
    !isRecord(value) || !isId(value.id) || !isConfig(value.config) ||
    !Array.isArray(value.deckIds) || !Array.isArray(value.outcomes) ||
    !isTimestamp(value.currentIndex) || !isTimestamp(value.startedAt) ||
    typeof value.reflection !== 'string' || value.reflection.length > MAX_REFLECTION_LENGTH ||
    value.deckIds.length !== value.config.cardCount || new Set(value.deckIds).size !== value.deckIds.length ||
    value.currentIndex !== value.outcomes.length || value.currentIndex > value.deckIds.length
  ) return false

  const config = value.config
  const deck = value.deckIds
  const available = new Set(filterCards(config).map(({ id }) => id))
  if (!deck.every((id) => available.has(id))) return false
  if (!value.outcomes.every((outcome, index) =>
    isRecord(outcome) && outcome.cardId === deck[index] && outcome.playerId === playerAt(config, index).id &&
    (outcome.status === 'completed' || outcome.status === 'skipped'),
  )) return false

  const durationMs = (cardsById.get(deck[value.currentIndex])?.durationSeconds ?? 0) * 1000
  if (value.status === 'playing') {
    return value.finishedAt === null && value.reflection === '' && value.currentIndex < deck.length &&
      isTimer(value.timer, durationMs, true)
  }
  return value.status === 'finished' && isTimestamp(value.finishedAt) && value.finishedAt >= value.startedAt &&
    isTimer(value.timer, durationMs, false)
}

export function readState(storage: StorageAccess, now: number): ReadResult {
  let raw: string | null
  try {
    raw = storage().getItem(STORAGE_KEY)
  } catch {
    return { data: emptyState(), issue: 'storage' }
  }
  if (raw === null) return { data: emptyState(), issue: null }

  try {
    const data: unknown = JSON.parse(raw)
    if (
      isRecord(data) && data.version === 1 &&
      (data.session === null || isSession(data.session)) &&
      (data.draftConfig === undefined || isConfig(data.draftConfig, true))
    ) {
      const session = data.session
      return {
        data: {
          version: 1,
          session: session ? { ...session, timer: reconcileTimer(session.timer, now) } : null,
          draftConfig: data.draftConfig,
        },
        issue: null,
      }
    }
  } catch {
    // An unreadable snapshot is handled the same way as an invalid one.
  }
  return { data: emptyState(), issue: 'recovery' }
}

export function writeState(storage: StorageAccess, data: StoredState): boolean {
  try {
    if (data.session || data.draftConfig) storage().setItem(STORAGE_KEY, JSON.stringify(data))
    else storage().removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
