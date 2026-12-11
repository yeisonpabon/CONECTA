import { beforeEach, describe, expect, it, vi } from 'vitest'
import { currentCard, finishSession, newDraft, resolveCard, startSession } from './engine'
import { emptyState, readState, STORAGE_KEY, writeState } from './persistence'
import { gameReducer } from './reducer'

const storage = () => localStorage
const config = {
  ...newDraft(),
  players: [{ id: 'p1', name: 'Ana' }, { id: 'p2', name: 'Luis' }],
}
const original = startSession(config, 'partida', 10, () => 0.99)!

beforeEach(() => localStorage.clear())

describe('persistencia', () => {
  it('conserva mazo, turno, resultados y reloj, y reconcilia un reloj expirado sin avanzar', () => {
    const session = resolveCard(original, original.deckIds[0], 'skipped', 20)
    const cardId = currentCard(session)!.id
    const data = gameReducer({ version: 1, session }, { type: 'timer', action: 'start', sessionId: session.id, cardId, now: 30 })
    expect(writeState(storage, data)).toBe(true)
    expect(readState(storage, 10_000).data.session).toEqual(data.session)
    const expired = readState(storage, 999_999).data.session!
    expect(expired).toMatchObject({
      status: 'playing', currentIndex: 1, outcomes: session.outcomes, deckIds: original.deckIds,
      timer: { status: 'expired', remainingMs: 0 },
    })
    expect(currentCard(expired)?.id).toBe(cardId)
  })

  it('restaura configuraciones incompletas con errores de entrada', () => {
    const draft = { ...newDraft(), cardCount: 0, modes: [] }
    expect(writeState(storage, { ...emptyState(), draftConfig: draft })).toBe(true)
    expect(readState(storage, 0)).toEqual({ data: { ...emptyState(), draftConfig: draft }, issue: null })
  })

  it('rechaza estructuras incoherentes y versiones desconocidas', () => {
    const variations = [
      { version: 2, session: original },
      { version: 1, session: { ...original, deckIds: [...original.deckIds.slice(0, -1), 'missing'] } },
      { version: 1, session: { ...original, deckIds: original.deckIds.map(() => original.deckIds[0]) } },
      { version: 1, session: { ...original, currentIndex: 7 } },
      { version: 1, session: { ...original, config: { ...config, players: [config.players[0]] } } },
      { version: 1, session: { ...original, timer: { status: 'running', deadlineAt: null, remainingMs: 100 } } },
      { version: 1, session: { ...original, currentIndex: 1, outcomes: [{ cardId: original.deckIds[0], playerId: 'p2', status: 'completed' }] } },
    ]
    for (const invalid of [...variations.map((value) => JSON.stringify(value)), '{malformed']) {
      localStorage.setItem(STORAGE_KEY, invalid)
      expect(readState(storage, 0)).toEqual({ data: emptyState(), issue: 'recovery' })
    }
  })

  it('conserva reflexión y elimina solo la clave propia', () => {
    const session = { ...finishSession(original, 20), reflection: 'Escuchar más.' }
    writeState(storage, { version: 1, session })
    localStorage.setItem('otra-app', 'conservar')
    expect(readState(storage, 0).data.session?.reflection).toBe('Escuchar más.')
    expect(writeState(storage, emptyState())).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(localStorage.getItem('otra-app')).toBe('conservar')
  })

  it('detecta almacenamiento bloqueado y errores de escritura', () => {
    const blocked = () => { throw new Error('Sin acceso a localStorage') }
    expect(readState(blocked, 0)).toEqual({ data: emptyState(), issue: 'storage' })
    expect(writeState(blocked, emptyState())).toBe(false)
    const setItem = vi.fn(() => { throw new Error('Cuota superada') })
    expect(writeState(() => ({ getItem: vi.fn(), setItem, removeItem: vi.fn() }), { version: 1, session: original })).toBe(false)
    expect(setItem).toHaveBeenCalledOnce()
  })
})
