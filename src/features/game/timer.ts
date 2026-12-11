import type { TimerState } from './types'

export type TimerAction = 'start' | 'pause' | 'reset' | 'expire'

export function idleTimer(durationSeconds: number): TimerState {
  return { status: 'idle', remainingMs: durationSeconds * 1000, deadlineAt: null }
}

export function remainingTime(timer: TimerState, now: number): number {
  return timer.status === 'running' ? Math.max(0, timer.deadlineAt - now) : timer.remainingMs
}

export function reconcileTimer(timer: TimerState, now: number): TimerState {
  return timer.status === 'running' && remainingTime(timer, now) === 0
    ? { status: 'expired', remainingMs: 0, deadlineAt: null }
    : timer
}

export function updateTimer(
  timer: TimerState,
  action: TimerAction,
  durationSeconds: number,
  now: number,
): TimerState {
  const current = reconcileTimer(timer, now)
  switch (action) {
    case 'start':
      if (current.status === 'idle' || current.status === 'paused') {
        return { status: 'running', remainingMs: current.remainingMs, deadlineAt: now + current.remainingMs }
      }
      return current
    case 'pause':
      return current.status === 'running'
        ? { status: 'paused', remainingMs: Math.min(current.remainingMs, remainingTime(current, now)), deadlineAt: null }
        : current
    case 'reset':
      return current.status === 'idle' ? current : idleTimer(durationSeconds)
    case 'expire':
      return current
  }
}

export function formatClock(remainingMs: number): string {
  const seconds = Math.ceil(remainingMs / 1000)
  return [Math.floor(seconds / 60), seconds % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}
