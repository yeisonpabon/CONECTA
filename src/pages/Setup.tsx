import { Check, Clock3, Layers2, Plus, UsersRound, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { categoryIcons, modeIcons } from '../components/catalogIcons'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/identity'
import { categories, modes } from '../data/catalog'
import { useGame } from '../features/game/context'
import {
  adjustCardCount, cardCountOptions, estimatedMinutes, filterCards, MAX_PLAYERS,
  MIN_PLAYERS, newDraft, newId, playerNameErrors, startSession,
} from '../features/game/engine'
import type { GameConfig } from '../features/game/types'

function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

export function Setup() {
  const { state, dispatch } = useGame()
  const [initial] = useState(newDraft)
  const config = state.draftConfig ?? initial
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [showDiscard, setShowDiscard] = useState(false)
  const focusAfterChange = useRef<string | null>(null)
  const navigate = useNavigate()
  const active = state.session?.status === 'playing'
  const available = filterCards(config)
  const options = cardCountOptions(available.length)
  const playerErrors = playerNameErrors(config.players)
  const playerCountError = config.players.length < MIN_PLAYERS ? 'Agrega al menos dos participantes.' : ''
  const modesError = config.modes.length === 0
  const categoriesError = config.categories.length === 0
  const matchingError = available.length === 0
  const estimate = estimatedMinutes(available, config.cardCount)
  const allModes = config.modes.length === modes.length
  const allCategories = config.categories.length === categories.length

  useLayoutEffect(() => {
    if (focusAfterChange.current) {
      document.getElementById(focusAfterChange.current)?.focus()
      focusAfterChange.current = null
    }
  }, [config.players])

  function change(next: GameConfig) {
    dispatch({ type: 'draft', config: next })
  }

  function updateFilters(filters: Partial<Pick<GameConfig, 'categories' | 'modes'>>) {
    change(adjustCardCount({ ...config, ...filters }))
  }

  function begin() {
    const session = startSession(config, newId(), Date.now())
    if (session) {
      dispatch({ type: 'begin', session })
      navigate('/jugar')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttempted(true)
    const invalid = config.players.find(({ id }) => playerErrors[id])
    if (invalid || playerCountError) {
      document.getElementById(invalid ? 'player-' + invalid.id : 'add-player')?.focus()
      return
    }
    if (matchingError) return
    if (active) setShowDiscard(true)
    else begin()
  }

  return (
    <>
      <PageHeader />
      <main id="contenido" tabIndex={-1} className="content-column setup">
        <div className="page-intro">
          <h1 tabIndex={-1}>Configurar partida</h1>
          <p>Reúnan al grupo y elijan qué quieren jugar.</p>
          {active && <Link className="button button-text active-link" to="/jugar">Continuar partida en curso</Link>}
        </div>

        <form className="setup-form" onSubmit={submit} noValidate>
          <section className="setup-panel" aria-labelledby="jugadores-titulo">
            <div className="panel-heading">
              <span className="section-icon section-lime"><UsersRound size={21} aria-hidden="true" /></span>
              <div>
                <h2 id="jugadores-titulo">¿Quiénes juegan?</h2>
                <p id="jugadores-ayuda">De 2 a 10 participantes. El orden define los turnos.</p>
              </div>
            </div>
            <div className="player-list">
              {config.players.map((player, index) => {
                const error = (attempted || touched.has(player.id)) && playerErrors[player.id]
                return (
                  <div className="player-row" key={player.id}>
                    <label htmlFor={'player-' + player.id} className="player-label">
                      <span className="player-number" aria-hidden="true">{index + 1}</span>
                      <span className="sr-only">Nombre o apodo de participante {index + 1}</span>
                    </label>
                    <input
                      id={'player-' + player.id}
                      value={player.name}
                      placeholder="Nombre o apodo"
                      autoComplete="off"
                      enterKeyHint="done"
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? 'error-' + player.id : undefined}
                      onBlur={() => setTouched((previous) => new Set(previous).add(player.id))}
                      onChange={(event) => change({
                        ...config,
                        players: config.players.map((entry) => entry.id === player.id ? { ...entry, name: event.target.value } : entry),
                      })}
                    />
                    <button
                      type="button"
                      className="icon-button remove-player"
                      aria-label={'Eliminar participante ' + (index + 1)}
                      onClick={() => {
                        const remaining = config.players.filter(({ id }) => id !== player.id)
                        const next = remaining[Math.min(index, remaining.length - 1)]
                        focusAfterChange.current = next ? 'player-' + next.id : 'add-player'
                        change({ ...config, players: remaining })
                      }}
                    ><X size={19} aria-hidden="true" /></button>
                    {error && <p className="field-error player-error" id={'error-' + player.id}>{error}</p>}
                  </div>
                )
              })}
            </div>
            <div className="player-actions">
              <button
                id="add-player"
                type="button"
                className="button button-text"
                disabled={config.players.length >= MAX_PLAYERS}
                aria-describedby={attempted && playerCountError ? 'jugadores-error' : 'jugadores-ayuda'}
                onClick={() => {
                  const id = newId()
                  focusAfterChange.current = 'player-' + id
                  change({ ...config, players: [...config.players, { id, name: '' }] })
                }}
              ><Plus size={18} aria-hidden="true" /> Agregar participante</button>
              <span className="capacity">{config.players.length} / {MAX_PLAYERS}</span>
            </div>
            {attempted && playerCountError && <p id="jugadores-error" className="field-error" role="alert">{playerCountError}</p>}
          </section>

          <section className="setup-panel" aria-labelledby="modalidades-titulo">
            <div className="panel-heading panel-heading-action">
              <div>
                <h2 id="modalidades-titulo">Modalidades</h2>
                <p>Elijan una o varias formas de jugar.</p>
              </div>
              <button type="button" className="button button-text filter-toggle" onClick={() => updateFilters({
                modes: allModes ? [] : modes.map(({ id }) => id),
              })}>{allModes ? 'Quitar todas' : 'Elegir todas'}<span className="sr-only"> las modalidades</span></button>
            </div>
            <div className="mode-grid" role="group" aria-labelledby="modalidades-titulo" aria-describedby={modesError ? 'modalidades-error' : undefined}>
              {modes.map((mode) => {
                const Icon = modeIcons[mode.id]
                return (
                  <label key={mode.id} className="mode-option option-label">
                    <input className="option-input" type="checkbox" checked={config.modes.includes(mode.id)}
                      onChange={() => updateFilters({ modes: toggle(config.modes, mode.id) })} />
                    <Icon size={21} aria-hidden="true" />
                    <span className="option-check"><Check size={14} aria-hidden="true" /></span>
                    <span className="mode-name">{mode.label}</span>
                    <span className="mode-description">{mode.description}</span>
                  </label>
                )
              })}
            </div>
            {modesError && <p id="modalidades-error" className="field-error" role="alert">Elijan al menos una modalidad.</p>}
          </section>

          <section className="setup-panel" aria-labelledby="categorias-titulo">
            <div className="panel-heading panel-heading-action">
              <div>
                <h2 id="categorias-titulo">Habilidades</h2>
                <p>Elijan las categorías que quieren explorar.</p>
              </div>
              <button type="button" className="button button-text filter-toggle" onClick={() => updateFilters({
                categories: allCategories ? [] : categories.map(({ id }) => id),
              })}>{allCategories ? 'Quitar todas' : 'Elegir todas'}<span className="sr-only"> las categorías</span></button>
            </div>
            <div className="category-grid" role="group" aria-labelledby="categorias-titulo" aria-describedby={categoriesError ? 'categorias-error' : undefined}>
              {categories.map((category) => {
                const Icon = categoryIcons[category.id]
                return (
                  <label key={category.id} className="category-option option-label">
                    <input className="option-input" type="checkbox" checked={config.categories.includes(category.id)}
                      onChange={() => updateFilters({ categories: toggle(config.categories, category.id) })} />
                    <span className="category-symbol" style={{ backgroundColor: category.color }}><Icon size={17} aria-hidden="true" /></span>
                    <span>{category.label}</span>
                    <span className="option-check"><Check size={14} aria-hidden="true" /></span>
                  </label>
                )
              })}
            </div>
            {categoriesError && <p id="categorias-error" className="field-error" role="alert">Elijan al menos una categoría.</p>}
          </section>

          <section className="setup-panel" aria-labelledby="baraja-titulo">
            <div className="panel-heading">
              <span className="section-icon section-violet"><Layers2 size={21} aria-hidden="true" /></span>
              <div>
                <h2 id="baraja-titulo">Cantidad de cartas</h2>
                <p role="status">
                  {available.length === 1 ? '1 carta disponible' : available.length + ' cartas disponibles'} con estos filtros.
                </p>
              </div>
            </div>
            {matchingError ? <p className="field-error">No hay cartas. Cambien las modalidades o las categorías para continuar.</p> : (
              <>
                <div className="count-options" role="group" aria-labelledby="baraja-titulo">
                  {options.map(({ value, all }) => (
                    <label key={value} className="count-option option-label">
                      <input type="radio" className="option-input" name="cantidad" checked={value === config.cardCount}
                        onChange={() => change({ ...config, cardCount: value })} />
                      {all ? 'Todas las disponibles (' + value + ')' : value + ' cartas'}
                    </label>
                  ))}
                </div>
                <p className="estimate"><Clock3 size={17} aria-hidden="true" /> <span><strong>Unos {estimate} min.</strong> Estimación sin conversaciones extra.</span></p>
              </>
            )}
          </section>

          <div className="action-dock setup-dock">
            <button type="submit" className="button button-primary w-full" disabled={matchingError}><Layers2 size={18} aria-hidden="true" /> Iniciar partida</button>
          </div>
        </form>
      </main>
      {showDiscard && (
        <ConfirmDialog
          title="¿Reemplazar la partida en curso?"
          confirmLabel="Descartar e iniciar"
          onCancel={() => setShowDiscard(false)}
          onConfirm={begin}
        >
          Se perderá el progreso de la partida actual y empezarán con la configuración que acaban de elegir.
        </ConfirmDialog>
      )}
    </>
  )
}
