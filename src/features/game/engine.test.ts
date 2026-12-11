import { describe, expect, it } from 'vitest'
import source from '../../../cartas.json'
import { cards } from '../../data/cards'
import { categories, modes } from '../../data/catalog'
import {
  adjustCardCount, cardCountOptions, currentCard, estimatedMinutes, filterCards,
  finishSession, playerAt, playerNameErrors, resolveCard, shuffle, startSession, summarize,
} from './engine'
import type { GameConfig } from './types'

const config: GameConfig = {
  players: [{ id: 'p1', name: '  Ana ' }, { id: 'p2', name: 'Luis' }, { id: 'p3', name: 'Luz' }],
  categories: categories.map(({ id }) => id),
  modes: modes.map(({ id }) => id),
  cardCount: 6,
}

describe('contenido y configuración', () => {
  it('usa el mazo original completo, con IDs únicos y todas las combinaciones', () => {
    expect(cards).toEqual(source)
    expect(cards).toHaveLength(30)
    expect(new Set(cards.map(({ id }) => id)).size).toBe(30)
    for (const category of categories) {
      expect(cards.filter((card) => card.category === category.id)).toHaveLength(5)
      for (const mode of modes) {
        expect(filterCards({ categories: [category.id], modes: [mode.id] }).length).toBeGreaterThan(0)
      }
    }
    for (const mode of modes) {
      expect(cards.filter((card) => card.mode === mode.id)).toHaveLength(10)
    }
    for (const card of cards) {
      expect(Number.isInteger(card.durationSeconds)).toBe(true)
      expect(card.durationSeconds).toBeGreaterThan(0)
      expect(card.instructions.trim().length).toBeGreaterThan(0)
      expect(card.title.trim().length).toBeGreaterThan(0)
      expect(card.reflection.trim().length).toBeGreaterThan(0)
    }
  })

  it('rechaza nombres vacíos, largos o repetidos y tamaños fuera de rango', () => {
    const invalid = [{ id: 'a', name: ' ' }, { id: 'b', name: 'Ána' }, { id: 'c', name: ' áNA ' }, { id: 'd', name: 'a'.repeat(25) }]
    expect(Object.keys(playerNameErrors(invalid))).toEqual(['a', 'b', 'c', 'd'])
    expect(startSession({ ...config, players: invalid }, 'game', 100)).toBeNull()
    expect(startSession({ ...config, players: config.players.slice(0, 1) }, 'game', 100)).toBeNull()
    expect(startSession({ ...config, players: Array.from({ length: 11 }, (_, index) => ({ id: String(index), name: 'Jugador ' + index })) }, 'game', 100)).toBeNull()
    expect(startSession(config, 'game', 100)?.config.players[0].name).toBe('Ana')
  })

  it('interseca filtros, ofrece todos los valores válidos y reajusta la cantidad', () => {
    const narrow = { ...config, categories: ['communication' as const], modes: ['challenge' as const], cardCount: 30 }
    expect(filterCards(narrow).map(({ id }) => id)).toEqual(['card-03', 'card-04'])
    expect(cardCountOptions(0)).toEqual([])
    expect(cardCountOptions(2)).toEqual([{ value: 2, all: true }])
    expect(cardCountOptions(14).map(({ value }) => value)).toEqual([6, 12, 14])
    expect(cardCountOptions(30)).toEqual([6, 12, 18, 30].map((value) => ({ value, all: false })))
    expect(adjustCardCount(narrow).cardCount).toBe(2)
    expect(adjustCardCount({ ...narrow, categories: [] }).cardCount).toBe(0)
    expect(startSession(narrow, 'game', 100)).toBeNull()
    expect(estimatedMinutes(filterCards(narrow), 2)).toBe(5)
  })
})

describe('sesión', () => {
  it('baraja una copia y guarda cartas únicas en un orden fijo', () => {
    const input = [1, 2, 3, 4]
    expect(shuffle(input, () => 0)).toEqual([2, 3, 4, 1])
    expect(input).toEqual([1, 2, 3, 4])
    const game = startSession({ ...config, cardCount: 30 }, 'game', 100, () => 0)!
    expect(new Set(game.deckIds).size).toBe(30)
    expect(game.deckIds.slice(0, 2)).toEqual(['card-02', 'card-03'])
  })

  it('avanza exactamente una vez y rota después de saltos y cartas colaborativas', () => {
    const grouped: GameConfig = { ...config, players: config.players.slice(0, 2), modes: ['collaborative'] }
    let game = startSession(grouped, 'game', 100, () => 0.99)!
    expect(currentCard(game)?.mode).toBe('collaborative')
    const [first, second] = game.deckIds
    game = resolveCard(game, first, 'skipped', 101)
    expect(playerAt(game.config, game.currentIndex).id).toBe('p2')
    expect(resolveCard(game, first, 'completed', 101)).toBe(game)
    game = resolveCard(game, second, 'completed', 102)
    expect(playerAt(game.config, game.currentIndex).id).toBe('p1')
    expect(game.timer.status).toBe('idle')
    expect(game.outcomes.map(({ playerId, status }) => [playerId, status])).toEqual([['p1', 'skipped'], ['p2', 'completed']])
  })

  it('distingue cartas pendientes y resume solo actividades realizadas por categoría', () => {
    const game = startSession(config, 'game', 100, () => 0.99)!
    const completed = resolveCard(game, game.deckIds[0], 'completed', 101)
    const skipped = resolveCard(completed, game.deckIds[1], 'skipped', 102)
    const result = finishSession(skipped, 103)
    expect(summarize(result)).toMatchObject({ completed: 1, skipped: 1, pending: 4, players: 3 })
    expect(summarize(result).byCategory.map(({ count }) => count)).toEqual([1, 0, 0, 0, 0, 0])
    expect(resolveCard(result, game.deckIds[2], 'completed', 104)).toBe(result)
  })

  it('finaliza al resolver la última carta y deja el mazo sin pendientes', () => {
    const game = startSession(config, 'game', 100, () => 0.99)!
    const result = game.deckIds.reduce((current, id) => resolveCard(current, id, 'completed', 101), game)
    expect(result.status).toBe('finished')
    expect(currentCard(result)).toBeUndefined()
    expect(result.currentIndex).toBe(game.deckIds.length)
    expect(result.timer.remainingMs).toBe(0)
    expect(summarize(result)).toMatchObject({ completed: 6, skipped: 0, pending: 0 })
  })
})
