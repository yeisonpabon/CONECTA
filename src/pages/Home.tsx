import { BookOpen, Layers2, MessagesSquare, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { categoryIcons, modeIcons } from '../components/catalogIcons'
import { PageHeader } from '../components/identity'
import { cards } from '../data/cards'
import { categories, modes } from '../data/catalog'
import { useGame } from '../features/game/context'
import { newDraft } from '../features/game/engine'

function DeckArtwork() {
  const Empathy = categoryIcons.empathy
  const Creativity = categoryIcons.creativity
  return (
    <div className="deck-art" aria-hidden="true">
      <div className="art-orbit" />
      <Sparkles className="art-sparks art-sparks-top" strokeWidth={1.5} />
      <Sparkles className="art-sparks art-sparks-bottom" strokeWidth={1.5} />
      <div className="art-card art-card-left"><Empathy strokeWidth={1.45} /></div>
      <div className="art-card art-card-right"><Creativity strokeWidth={1.45} /></div>
      <div className="art-card art-card-front">
        <span className="art-card-category"><MessagesSquare size={16} strokeWidth={2} /> Comunicación</span>
        <div className="art-emblem">
          <span />
          <MessagesSquare strokeWidth={1.2} />
        </div>
        <span className="art-card-mode">Conversemos <Sparkles size={15} /></span>
      </div>
    </div>
  )
}

export function Home() {
  const { state, dispatch } = useGame()
  const navigate = useNavigate()
  const [showDiscard, setShowDiscard] = useState(false)
  const active = state.session?.status === 'playing'

  return (
    <>
      <PageHeader />
      <main id="contenido" tabIndex={-1} className="home">
        <section className="home-hero">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><Layers2 size={17} aria-hidden="true" /> Juego de cartas presencial</p>
            <h1 tabIndex={-1}>Más allá de<br className="hero-break" /> <em>las palabras.</em></h1>
            <p className="hero-summary">Un juego de cartas para escucharnos, compartir y descubrir nuevas maneras de conectar.</p>
            <div className="hero-actions flex flex-wrap items-center gap-2.5">
              {active ? (
                <>
                  <Link className="button button-primary" to="/jugar">Continuar partida</Link>
                  <button className="button button-outline" type="button" onClick={() => setShowDiscard(true)}>Jugar ahora</button>
                </>
              ) : (
                <Link className="button button-primary" to="/configurar">Jugar ahora</Link>
              )}
              <a className="button button-text" href="#como-se-juega"><BookOpen size={18} aria-hidden="true" /> Cómo se juega</a>
            </div>
          </div>
          <DeckArtwork />
          <ul className="hero-facts" aria-label="La baraja en cifras">
            <li><UsersRound size={17} aria-hidden="true" /><span><strong>2–10</strong> personas</span></li>
            <li><Layers2 size={17} aria-hidden="true" /><span><strong>{cards.length}</strong> cartas</span></li>
            <li><Sparkles size={17} aria-hidden="true" /><span><strong>{categories.length}</strong> habilidades</span></li>
          </ul>
        </section>

        <section id="como-se-juega" className="home-rules" aria-labelledby="reglas-titulo">
          <div className="rules-intro">
            <h2 id="reglas-titulo">Cómo se juega</h2>
            <p>Reúnan a su grupo y compartan un solo dispositivo. Lean una carta por turno y decidan si quieren hacer la actividad o pasar. En las cartas grupales, quien tiene el turno guía y todos pueden participar.</p>
          </div>
          <ul className="rules-modes">
            {modes.map((mode) => {
              const Icon = modeIcons[mode.id]
              return (
                <li key={mode.id}>
                  <Icon size={24} aria-hidden="true" />
                  <div><h3>{mode.label}</h3><p>{mode.description}</p></div>
                </li>
              )
            })}
          </ul>
          <p className="rules-reminder"><ShieldCheck size={20} aria-hidden="true" /> Puedes pasar, adaptar el reto o usar una situación inventada.</p>
        </section>
      </main>
      <footer className="home-footer">Hecho para jugar en grupo. Tus datos se guardan en este dispositivo cuando el almacenamiento está disponible.</footer>
      {showDiscard && (
        <ConfirmDialog
          title="¿Descartar la partida en curso?"
          confirmLabel="Descartar y configurar"
          onCancel={() => setShowDiscard(false)}
          onConfirm={() => {
            dispatch({ type: 'discard', config: newDraft() })
            navigate('/configurar')
          }}
        >
          Se perderá el progreso de la partida actual.
        </ConfirmDialog>
      )}
    </>
  )
}
