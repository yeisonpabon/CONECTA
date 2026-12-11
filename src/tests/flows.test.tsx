import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../app/App'
import { GameProvider } from '../features/game/GameProvider'
import { STORAGE_KEY } from '../features/game/persistence'
import type { GameSession } from '../features/game/types'

function open(path: string) {
  return render(<GameProvider><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></GameProvider>)
}

function storedGame(): GameSession {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').session
}

async function fillPlayers(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: /participante 1/i }), 'Ana')
  await user.type(screen.getByRole('textbox', { name: /participante 2/i }), 'Luis')
}

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(Math, 'random').mockReturnValue(0.999999)
})
afterEach(() => vi.restoreAllMocks())

describe('flujos de Conecta', () => {
  it('configura una carta real, la completa, guarda nota y prepara otra partida', async () => {
    const user = userEvent.setup()
    open('/')
    await user.click(screen.getByRole('link', { name: 'Jugar ahora' }))
    expect(screen.getByRole('heading', { name: 'Configurar partida' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    const first = screen.getByRole('textbox', { name: /participante 1/i })
    expect(first).toHaveFocus()
    expect(first).toHaveAccessibleDescription('Escribe un nombre o apodo.')

    await fillPlayers(user)
    await user.click(screen.getByRole('button', { name: 'Quitar todas las modalidades' }))
    expect(screen.getByRole('button', { name: 'Iniciar partida' })).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: /conversemos/i }))
    await user.click(screen.getByRole('button', { name: 'Quitar todas las categorías' }))
    await user.click(screen.getByRole('checkbox', { name: 'Trabajo en equipo' }))
    expect(screen.getByRole('radio', { name: 'Todas las disponibles (1)' })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    expect(await screen.findByRole('heading', { name: 'Lo que aportamos' })).toBeInTheDocument()
    expect(screen.getByText('Listo para iniciar')).toBeInTheDocument()
    await user.click(screen.getByText('Para reflexionar'))
    expect(screen.getByText('¿Qué se haría más fácil con las tareas que eligieron?')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Completar' }))

    expect(await screen.findByRole('heading', { name: '¡Qué buena conexión!' })).toBeInTheDocument()
    const category = screen.getByText('Trabajo en equipo').closest('li')!
    expect(within(category).getByText('1')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: /nota grupal/i }), 'Escuchamos todas las ideas.')
    expect(storedGame().reflection).toBe('Escuchamos todas las ideas.')
    await user.click(screen.getByRole('button', { name: 'Jugar de nuevo' }))
    expect(screen.getByRole('textbox', { name: /participante 1/i })).toHaveValue('Ana')
    expect(screen.getByRole('radio', { name: 'Todas las disponibles (1)' })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    expect(storedGame()).toMatchObject({ reflection: '', outcomes: [], timer: { status: 'idle' } })
  })

  it('salta una sola carta, recupera el turno y el reloj, finaliza y borra con confirmación', async () => {
    const user = userEvent.setup()
    const first = open('/configurar')
    await fillPlayers(user)
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    await user.click(screen.getByRole('button', { name: 'Iniciar' }))
    expect(storedGame().timer.status).toBe('running')
    const skip = screen.getByRole('button', { name: 'Saltar' })
    fireEvent.click(skip, { detail: 1 })
    fireEvent.click(skip, { detail: 2 })
    expect(storedGame()).toMatchObject({ currentIndex: 1, outcomes: [{ playerId: storedGame().config.players[0].id, status: 'skipped' }] })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Saltar' })).toHaveAttribute('aria-disabled', 'false'))
    expect(storedGame().timer).toMatchObject({ status: 'idle', deadlineAt: null })
    await user.click(screen.getByRole('button', { name: 'Iniciar' }))
    const running = storedGame()
    expect(running.timer.status).toBe('running')
    first.unmount()

    const resumed = open('/jugar')
    expect(screen.getByRole('heading', { name: 'Una petición clara' })).toBeInTheDocument()
    expect(screen.getByText('Luis', { selector: 'strong' })).toBeInTheDocument()
    expect(storedGame().deckIds).toEqual(running.deckIds)
    await user.click(screen.getByRole('button', { name: 'Pausar' }))
    expect(screen.getByText('En pausa')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reanudar' }))
    expect(storedGame().timer.status).toBe('running')
    await user.click(screen.getByRole('button', { name: 'Reiniciar temporizador' }))
    expect(screen.getByText('Listo para iniciar')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Finalizar partida' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByRole('heading', { name: 'Una petición clara' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Finalizar partida' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Finalizar y ver resumen' }))
    expect(await screen.findByRole('heading', { name: 'Partida finalizada' })).toBeInTheDocument()
    expect(screen.getByText('Pendientes').nextElementSibling).toHaveTextContent('5')
    resumed.unmount()

    const direct = open('/jugar')
    expect(await screen.findByRole('heading', { name: 'Configurar partida' })).toBeInTheDocument()
    direct.unmount()
    open('/resultados')
    expect(screen.getByRole('heading', { name: 'Partida finalizada' })).toBeInTheDocument()

    localStorage.setItem('otra-app', 'conservar')
    const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementationOnce(() => {
      throw new Error('Borrado bloqueado')
    })
    await user.click(screen.getByRole('button', { name: 'Borrar datos locales' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Borrar datos locales' }))
    expect(screen.getByText(/no se pudieron borrar los datos/i)).toBeInTheDocument()
    expect(storedGame().status).toBe('finished')
    remove.mockRestore()
    await user.click(screen.getByRole('button', { name: 'Borrar datos locales' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Borrar datos locales' }))
    expect(await screen.findByRole('heading', { name: 'Más allá de las palabras.' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(localStorage.getItem('otra-app')).toBe('conservar')
  })

  it('recupera un reloj vencido y advierte sobre JSON corrupto', async () => {
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEY, '{inválido')
    const first = open('/jugar')
    expect(await screen.findByRole('heading', { name: 'Configurar partida' })).toBeInTheDocument()
    expect(screen.getByText(/no se pudo recuperar/i)).toBeInTheDocument()
    await fillPlayers(user)
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    const game = storedGame()
    first.unmount()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1, session: { ...game, timer: { status: 'running', remainingMs: 120_000, deadlineAt: Date.now() - 1 } },
    }))
    open('/resultados')
    expect(await screen.findByText('Tiempo terminado')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('00:00')
    expect(screen.getByRole('heading', { name: 'Escuchar antes de responder' })).toBeInTheDocument()
  })

  it('mantiene la partida en memoria y avisa si el almacenamiento falla', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Almacenamiento bloqueado') })
    open('/configurar')
    await fillPlayers(user)
    await user.click(screen.getByRole('button', { name: 'Iniciar partida' }))
    expect(await screen.findByText(/no se pueden guardar los cambios/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Escuchar antes de responder' })).toBeInTheDocument()
  })
})
