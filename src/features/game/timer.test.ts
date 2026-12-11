import { describe, expect, it } from 'vitest'
import { formatClock, idleTimer, reconcileTimer, remainingTime, updateTimer } from './timer'

describe('temporizador', () => {
  it('usa fechas límite y conserva los milisegundos al pausar y reanudar', () => {
    const idle = idleTimer(120)
    expect(remainingTime(idle, 200_000)).toBe(120_000)
    const running = updateTimer(idle, 'start', 120, 1_000)
    expect(running).toMatchObject({ status: 'running', deadlineAt: 121_000 })
    const paused = updateTimer(running, 'pause', 120, 1_720)
    expect(paused).toEqual({ status: 'paused', remainingMs: 119_280, deadlineAt: null })
    expect(remainingTime(paused, 200_000)).toBe(119_280)
    const resumed = updateTimer(paused, 'start', 120, 200_000)
    expect(resumed).toMatchObject({ status: 'running', deadlineAt: 319_280 })
    expect(remainingTime(resumed, 319_000)).toBe(280)
    expect(formatClock(280)).toBe('00:01')
    expect(updateTimer(resumed, 'reset', 120, 319_000)).toEqual(idle)
  })

  it('expira a cero y solo vuelve a iniciar después de reiniciar', () => {
    const running = updateTimer(idleTimer(1), 'start', 1, 2_000)
    expect(reconcileTimer(running, 2_999)).toBe(running)
    const expired = reconcileTimer(running, 20_000)
    expect(expired).toEqual({ status: 'expired', remainingMs: 0, deadlineAt: null })
    expect(formatClock(remainingTime(expired, 200_000))).toBe('00:00')
    expect(updateTimer(expired, 'start', 1, 20_000)).toBe(expired)
    expect(updateTimer(expired, 'reset', 1, 20_000)).toEqual(idleTimer(1))
  })
})
