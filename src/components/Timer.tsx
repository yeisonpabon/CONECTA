import { Clock3, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatClock, remainingTime } from '../features/game/timer'
import { playTimerAlert, prepareTimerAlert } from '../features/game/timerAlert'
import type { TimerAction } from '../features/game/timer'
import type { TimerState } from '../features/game/types'

const statusText = {
  idle: 'Listo para iniciar',
  running: 'En marcha',
  paused: 'En pausa',
  expired: 'Tiempo terminado',
} satisfies Record<TimerState['status'], string>

type Props = { timer: TimerState; onAction: (action: TimerAction, now: number) => void }

export function Timer({ timer, onAction }: Props) {
  const [now, setNow] = useState(Date.now)
  const deadline = timer.deadlineAt
  const previousStatus = useRef(timer.status)

  useEffect(() => {
    if (previousStatus.current === 'running' && timer.status === 'expired') playTimerAlert()
    previousStatus.current = timer.status
  }, [timer.status])

  useEffect(() => {
    if (deadline === null) return
    function tick() {
      const current = Date.now()
      setNow(current)
      if (deadline !== null && current >= deadline) onAction('expire', current)
    }
    const interval = window.setInterval(tick, 150)
    document.addEventListener('visibilitychange', tick)
    tick()
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline, onAction])

  const ms = Math.min(timer.remainingMs, remainingTime(timer, now))
  const primaryAction = timer.status === 'running' ? 'pause' : 'start'
  const primaryLabel = { idle: 'Iniciar', running: 'Pausar', paused: 'Reanudar', expired: 'Iniciar' }[timer.status]
  const PrimaryIcon = timer.status === 'running' ? Pause : Play

  return (
    <section className="timer-panel" aria-label="Temporizador">
      <div className="timer-readout">
        <Clock3 size={20} aria-hidden="true" className="timer-icon" />
        <div>
          <span className="time-digits" role="timer" aria-label={'Tiempo restante ' + formatClock(ms)}>{formatClock(ms)}</span>
          <p className="timer-status" role="status">{statusText[timer.status]}</p>
        </div>
      </div>
      <div className="timer-controls">
        {timer.status !== 'expired' && (
          <button type="button" className="button button-soft" onClick={() => {
            if (primaryAction === 'start') prepareTimerAlert()
            onAction(primaryAction, Date.now())
          }}>
            <PrimaryIcon size={16} aria-hidden="true" /> {primaryLabel}
          </button>
        )}
        <button type="button" className="icon-button timer-reset" aria-label="Reiniciar temporizador" title="Reiniciar temporizador"
          onClick={() => onAction('reset', Date.now())}><RotateCcw size={19} aria-hidden="true" /></button>
      </div>
    </section>
  )
}
