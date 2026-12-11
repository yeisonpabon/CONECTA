import { fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { idleTimer, updateTimer } from '../features/game/timer'
import { playTimerAlert, prepareTimerAlert } from '../features/game/timerAlert'
import type { TimerState } from '../features/game/types'
import { Timer } from './Timer'

vi.mock('../features/game/timerAlert', () => ({
  playTimerAlert: vi.fn(),
  prepareTimerAlert: vi.fn(),
}))

const expired: TimerState = { status: 'expired', remainingMs: 0, deadlineAt: null }

beforeEach(() => vi.clearAllMocks())

it('prepara el audio al iniciar y alerta una vez por vencimiento', () => {
  const onAction = vi.fn()
  const idle = idleTimer(120)
  const timer = (state: TimerState) => <StrictMode><Timer timer={state} onAction={onAction} /></StrictMode>
  const { rerender } = render(timer(idle))

  fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
  expect(prepareTimerAlert).toHaveBeenCalledOnce()
  expect(onAction).toHaveBeenCalledWith('start', expect.any(Number))
  expect(playTimerAlert).not.toHaveBeenCalled()

  const running = updateTimer(idle, 'start', 120, Date.now())
  rerender(timer(running))
  rerender(timer(expired))
  rerender(timer(expired))
  expect(screen.getByText('Tiempo terminado')).toBeInTheDocument()
  expect(playTimerAlert).toHaveBeenCalledOnce()

  rerender(timer(idle))
  rerender(timer(running))
  rerender(timer(expired))
  expect(playTimerAlert).toHaveBeenCalledTimes(2)
})

it('mantiene en silencio un reloj recuperado que ya estaba vencido', () => {
  render(<Timer timer={expired} onAction={vi.fn()} />)
  expect(screen.getByText('Tiempo terminado')).toBeInTheDocument()
  expect(playTimerAlert).not.toHaveBeenCalled()
})
