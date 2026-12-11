import { Check, HeartHandshake, Layers2, PenLine, RotateCcw, SkipForward, Trash2, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { categoryIcons } from '../components/catalogIcons'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/identity'
import { useGame } from '../features/game/context'
import { MAX_REFLECTION_LENGTH, newDraft, summarize } from '../features/game/engine'

const questions = [
  '¿Qué descubrimos hoy?',
  '¿Qué actividad nos hizo escuchar mejor?',
  '¿Qué queremos practicar la próxima vez?',
]

export function Results() {
  const { state, dispatch, issue, clearLocalData } = useGame()
  const [showClear, setShowClear] = useState(false)
  const navigate = useNavigate()
  const session = state.session

  if (session?.status !== 'finished') return <Navigate to={session ? '/jugar' : '/'} replace />
  const result = summarize(session)
  const metrics = [
    { label: 'Completadas', value: result.completed, icon: Check, tone: 'section-lime' },
    { label: 'Saltadas', value: result.skipped, icon: SkipForward, tone: 'section-violet' },
    { label: 'Pendientes', value: result.pending, icon: Layers2, tone: 'section-yellow' },
    { label: 'Participantes', value: result.players, icon: UsersRound, tone: 'section-blue' },
  ]

  return (
    <>
      <PageHeader />
      <main id="contenido" tabIndex={-1} className="content-column results">
        <div className="results-intro">
          <span className="results-icon"><HeartHandshake size={29} strokeWidth={1.6} aria-hidden="true" /></span>
          <h1 tabIndex={-1}>{result.completed > 0 ? '¡Qué buena conexión!' : 'Partida finalizada'}</h1>
        </div>
        <dl className="metrics">
          {metrics.map(({ icon: Icon, label, value, tone }) => (
            <div className="metric" key={label}>
              <span className={'metric-icon ' + tone}><Icon size={18} aria-hidden="true" /></span>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section className="results-panel" aria-labelledby="desglose-titulo">
          <h2 id="desglose-titulo">Actividades realizadas por habilidad</h2>
          <ul className="category-results">
            {result.byCategory.map(({ id, label, color, count }) => {
              const Icon = categoryIcons[id]
              return <li key={id}><span className="category-symbol" style={{ backgroundColor: color }}><Icon size={17} aria-hidden="true" /></span><span>{label}</span><strong>{count}</strong></li>
            })}
          </ul>
        </section>

        <section className="results-panel reflection-panel" aria-labelledby="reflexion-titulo">
          <div className="panel-heading">
            <span className="section-icon section-violet"><PenLine size={20} aria-hidden="true" /></span>
            <h2 id="reflexion-titulo">Para conversar en grupo</h2>
          </div>
          <ul className="reflection-questions">
            {questions.map((question) => <li key={question}>{question}</li>)}
          </ul>
          <label className="note-label" htmlFor="nota">Nota grupal <span>(opcional)</span></label>
          <p className="note-help" id="nota-ayuda">{issue === 'storage' || issue === 'deletion' ? 'El almacenamiento local no está disponible.' : 'Se guarda solo en este dispositivo.'}</p>
          <textarea
            id="nota"
            aria-describedby="nota-ayuda"
            maxLength={MAX_REFLECTION_LENGTH}
            rows={4}
            value={session.reflection}
            onChange={({ target }) => dispatch({ type: 'reflection', sessionId: session.id, text: target.value })}
          />
          <p className="note-count" aria-hidden="true">{session.reflection.length} / {MAX_REFLECTION_LENGTH}</p>
        </section>

        <div className="results-actions">
          <button className="button button-primary" type="button" onClick={() => {
            dispatch({ type: 'draft', config: session.config })
            navigate('/configurar')
          }}><RotateCcw size={17} aria-hidden="true" /> Jugar de nuevo</button>
          <button className="button button-outline" type="button" onClick={() => {
            dispatch({ type: 'draft', config: newDraft() })
            navigate('/configurar')
          }}>Nueva partida</button>
          <button className="button button-text clear-button" type="button" onClick={() => setShowClear(true)}><Trash2 size={16} aria-hidden="true" /> Borrar datos locales</button>
        </div>
      </main>
      {showClear && (
        <ConfirmDialog
          title="¿Borrar los datos locales?"
          confirmLabel="Borrar datos locales"
          onCancel={() => setShowClear(false)}
          onConfirm={() => {
            setShowClear(false)
            if (clearLocalData()) navigate('/', { replace: true })
          }}
        >
          Se eliminarán los nombres, la configuración, el resultado y la nota grupal de este dispositivo.
        </ConfirmDialog>
      )}
    </>
  )
}
