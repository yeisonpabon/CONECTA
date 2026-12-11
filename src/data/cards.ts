import source from '../../cartas.json'
import { isCategory, isMode } from './catalog'
import type { Card } from '../features/game/types'

function isCard(card: (typeof source)[number]): card is Card {
  return isCategory(card.category) && isMode(card.mode) &&
    [card.id, card.title, card.instructions, card.reflection].every((text) => text.trim().length > 0) &&
    Number.isInteger(card.durationSeconds) && card.durationSeconds > 0
}

export const cards: readonly Card[] = source.filter(isCard)
export const cardsById = new Map(cards.map((card) => [card.id, card]))
