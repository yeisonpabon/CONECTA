import { Check, ChevronDown, Clock3, LogOut, ShieldCheck, SkipForward, UserRound, UsersRound } from 'lucide-react'
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Navigate } from 'react-router'
import { categoryIcons } from '../components/catalogIcons'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Brand } from '../components/identity'
import { Timer } from '../components/Timer'
import { categories, modes } from '../data/catalog'
import { useGame } from '../features/game/context'
import { currentCard, playerAt } from '../features/game/engine'
import { formatClock } from '../features/game/timer'
import type { TimerAction } from '../features/game/timer'
import type { Card, GameSession, OutcomeStatus } from '../features/game/types'

type TurnProps = {
  card: Card
  playerName: string
  reduceMotion: boolean
  onEntered: () => void
}

function CardTurn({ card, playerName, reduceMotion, onEntered }: TurnProps) {
  const category = categories.find(({ id }) => id === card.category)!
  const mode = modes.find(({ id }) => id === card.mode)!
  const Icon = categoryIcons[card.category]
  const grouped = card.mode === 'collaborative'
  const TurnIcon = grouped ? UsersRound : UserRound
  const showing = useIsPresent()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
      inert={!showing}
      onAnimationComplete={() => { if (showing) onEntered() }}
    >
      <div className="game-turn">
        <span className="turn-symbol"><TurnIcon size={18} aria-hidden="true" /></span>
        {grouped ? <p><strong>{playerName}</strong> guía el reto <span>· Actividad grupal</span></p>
          : <p>Turno de <strong>{playerName}</strong></p>}
      </div>
      <article className="activity-card" style={{ backgroundColor: category.color }}>
        <div className="activity-meta">
          <span><Icon size={18} aria-hidden="true" /> {category.label}</span>
          <span>{mode.label}</span>
        </div>
        <h1 tabIndex={-1}>{card.title}</h1>
        <p className="activity-instructions">{card.instructions}</p>
        <div className="activity-bottom">
          <p><Clock3 size={17} aria-hidden="true" /> {formatClock(card.durationSeconds * 1000)} sugeridos</p>
          <details className="card-reflection">
            <summary>Para reflexionar <ChevronDown size={16} aria-hidden="true" /></summary>
            <p>{card.reflection}</p>
          </details>
        </div>
      </article>
    </motion.div>
  )
}

function Playing({ session, card }: { session: GameSession; card: Card }) {
  const { dispatch } = useGame()
  const [showFinish, setShowFinish] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const advanceLock = useRef<string | null>(null)
  const position = session.currentIndex + 1
  const reduceMotion = useReducedMotion() === true
  const main = useRef<HTMLElement>(null)

  const sendTimerAction = useCallback((action: TimerAction, now: number) => {
    dispatch({ type: 'timer', sessionId: session.id, cardId: card.id, action, now })
  }, [card.id, dispatch, session.id])

  const unlock = useCallback(() => {
    if (advanceLock.current && advanceLock.current !== card.id) {
      advanceLock.current = null
      setAdvancing(false)
      if (main.current?.contains(document.activeElement) || document.activeElement === document.body) {
        main.current?.querySelector('h1')?.focus()
      }
    }
  }, [card.id])

  useEffect(() => {
    if (!advancing) return
    const fallback = window.setTimeout(unlock, reduceMotion ? 0 : 600)
    return () => window.clearTimeout(fallback)
  }, [advancing, reduceMotion, unlock])

  function advance(event: MouseEvent<HTMLButtonElement>, status: OutcomeStatus) {
    if (event.detail > 1 || advanceLock.current) return
    advanceLock.current = card.id
    setAdvancing(true)
    dispatch({ type: 'resolve', sessionId: session.id, cardId: card.id, status, now: Date.now() })
  }

  return (
    <>
      <header className="site-header game-header">
        <Brand />
        <button className="button button-text end-button" type="button" onClick={() => setShowFinish(true)}><LogOut size={16} aria-hidden="true" /> Finalizar partida</button>
      </header>
      <main id="contenido" tabIndex={-1} ref={main} className="content-column game">
        <div className="game-progress">
          <p id="progreso-juego">Carta <strong>{position}</strong> de {session.deckIds.length}</p>
          <progress aria-labelledby="progreso-juego" value={position} max={session.deckIds.length} />
        </div>
        <AnimatePresence initial={false} mode="wait">
          <CardTurn
            key={card.id}
            card={card}
            playerName={playerAt(session.config, session.currentIndex).name}
            reduceMotion={reduceMotion}
            onEntered={unlock}
          />
        </AnimatePresence>
        <Timer key={card.id} timer={session.timer} onAction={sendTimerAction} />
        <div className="action-dock game-dock">
          <button className="button button-outline" type="button" aria-disabled={advancing}
            onKeyDown={(event) => { if (event.repeat) event.preventDefault() }}
            onClick={(event) => advance(event, 'skipped')}><SkipForward size={17} aria-hidden="true" /> Saltar</button>
          <button className="button button-primary" type="button" aria-disabled={advancing}
            onKeyDown={(event) => { if (event.repeat) event.preventDefault() }}
            onClick={(event) => advance(event, 'completed')}><Check size={20} aria-hidden="true" /> Completar</button>
        </div>
        <p className="game-reminder"><ShieldCheck size={18} aria-hidden="true" /> Puedes pasar, adaptar el reto o usar una situación inventada.</p>
      </main>
      {showFinish && (
        <ConfirmDialog
          title="¿Finalizar la partida?"
          confirmLabel="Finalizar y ver resumen"
          onCancel={() => setShowFinish(false)}
          onConfirm={() => dispatch({ type: 'finish', sessionId: session.id, now: Date.now() })}
        >
          Las cartas que queden en la baraja aparecerán como pendientes.
        </ConfirmDialog>
      )}
    </>
  )
}

export function Game() {
  const { state } = useGame()
  const session = state.session
  const [playingOnEntry] = useState(() => session?.status === 'playing' ? session.id : null)
  if (session?.status === 'finished' && session.id === playingOnEntry) return <Navigate to="/resultados" replace />
  const card = session && currentCard(session)
  return session && card ? <Playing key={session.id} session={session} card={card} /> : <Navigate to="/configurar" replace />
}
