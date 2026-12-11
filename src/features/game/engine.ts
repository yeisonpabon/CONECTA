import { cards, cardsById } from '../../data/cards'
import { categories, modes } from '../../data/catalog'
import { idleTimer } from './timer'
import type { Card, GameConfig, GameSession, OutcomeStatus, Player } from './types'

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 10
export const MAX_NAME_LENGTH = 24
export const MAX_REFLECTION_LENGTH = 500

export function newId(): string {
  return globalThis.crypto.randomUUID?.() ??
    Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, '0')).join('')
}

export function newDraft(): GameConfig {
  return {
    players: Array.from({ length: MIN_PLAYERS }, () => ({ id: newId(), name: '' })),
    categories: categories.map(({ id }) => id),
    modes: modes.map(({ id }) => id),
    cardCount: 6,
  }
}

export function playerNameErrors(players: Player[]): Record<string, string> {
  const trimmed = players.map(({ name }) => name.trim())
  const normalized = trimmed.map((name) => name.toLocaleLowerCase('es'))
  const errors: Record<string, string> = Object.create(null)

  players.forEach(({ id }, index) => {
    if (!trimmed[index]) errors[id] = 'Escribe un nombre o apodo.'
    else if (Array.from(trimmed[index]).length > MAX_NAME_LENGTH) errors[id] = 'Usa hasta 24 caracteres.'
    else if (normalized.indexOf(normalized[index]) !== normalized.lastIndexOf(normalized[index])) {
      errors[id] = 'Cada participante necesita un nombre o apodo distinto.'
    }
  })
  return errors
}

export function filterCards(config: Pick<GameConfig, 'categories' | 'modes'>): Card[] {
  return cards.filter((card) => config.categories.includes(card.category) && config.modes.includes(card.mode))
}

export function cardCountOptions(available: number) {
  const presets = [6, 12, 18, 30]
  const options = presets.filter((value) => value <= available).map((value) => ({ value, all: false }))
  if (available > 0 && !presets.includes(available)) options.push({ value: available, all: true })
  return options
}

export function adjustCardCount(config: GameConfig): GameConfig {
  const options = cardCountOptions(filterCards(config).length)
  const minimum = options[0]?.value ?? 0
  const cardCount = options.reverse().find(({ value }) => value <= config.cardCount)?.value
    ?? minimum
  return { ...config, cardCount }
}

export function estimatedMinutes(selectable: Card[], count: number): number {
  if (selectable.length === 0) return 0
  const totalSeconds = selectable.reduce((sum, card) => sum + card.durationSeconds, 0)
  return Math.round((totalSeconds / selectable.length) * count / 60)
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    const item = result[index]
    result[index] = result[other]
    result[other] = item
  }
  return result
}

export function startSession(config: GameConfig, id: string, now: number, random = Math.random): GameSession | null {
  const available = filterCards(config)
  if (
    config.players.length < MIN_PLAYERS || config.players.length > MAX_PLAYERS ||
    new Set(config.players.map((player) => player.id)).size !== config.players.length ||
    Object.keys(playerNameErrors(config.players)).length > 0 ||
    !cardCountOptions(available.length).some(({ value }) => value === config.cardCount)
  ) return null

  const deck = shuffle(available, random).slice(0, config.cardCount)
  return {
    id,
    status: 'playing',
    config: { ...config, players: config.players.map((player) => ({ ...player, name: player.name.trim() })) },
    deckIds: deck.map((card) => card.id),
    outcomes: [],
    currentIndex: 0,
    timer: idleTimer(deck[0].durationSeconds),
    startedAt: now,
    finishedAt: null,
    reflection: '',
  }
}

export function currentCard(session: GameSession): Card | undefined {
  return session.status === 'playing' ? cardsById.get(session.deckIds[session.currentIndex]) : undefined
}

export function playerAt(config: GameConfig, index: number): Player {
  return config.players[index % config.players.length]
}

export function finishSession(session: GameSession, now: number): GameSession {
  if (session.status === 'finished') return session
  return {
    ...session,
    status: 'finished',
    finishedAt: Math.max(now, session.startedAt),
    timer: idleTimer(currentCard(session)?.durationSeconds ?? 0),
  }
}

export function resolveCard(session: GameSession, expectedCardId: string, status: OutcomeStatus, now: number): GameSession {
  const card = currentCard(session)
  if (!card || card.id !== expectedCardId) return session

  const currentIndex = session.currentIndex + 1
  const next = cardsById.get(session.deckIds[currentIndex])
  const updated: GameSession = {
    ...session,
    currentIndex,
    outcomes: [...session.outcomes, { cardId: card.id, playerId: playerAt(session.config, session.currentIndex).id, status }],
    timer: idleTimer(next?.durationSeconds ?? 0),
  }
  return next ? updated : finishSession(updated, now)
}

export function summarize(session: GameSession) {
  const completed = session.outcomes.filter(({ status }) => status === 'completed')
  return {
    completed: completed.length,
    skipped: session.outcomes.length - completed.length,
    pending: session.deckIds.length - session.outcomes.length,
    players: session.config.players.length,
    byCategory: categories.map((category) => ({
      ...category,
      count: completed.filter(({ cardId }) => cardsById.get(cardId)?.category === category.id).length,
    })),
  }
}
