import { CircleAlert } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useGame } from '../features/game/context'
import { Game } from '../pages/Game'
import { Home } from '../pages/Home'
import { Results } from '../pages/Results'
import { Setup } from '../pages/Setup'

const titles: Record<string, string> = {
  '/': 'Conecta — Más allá de las palabras',
  '/configurar': 'Configurar partida — Conecta',
  '/jugar': 'Partida — Conecta',
  '/resultados': 'Resultados — Conecta',
}

const notices = {
  recovery: 'No se pudo recuperar la partida guardada. Puedes empezar de nuevo.',
  storage: 'No se pueden guardar los cambios en este dispositivo. Puedes seguir jugando, pero podrían perderse al recargar.',
  deletion: 'No se pudieron borrar los datos de este dispositivo. Puedes reintentar desde el resumen.',
}

export function App() {
  const { pathname } = useLocation()
  const { issue } = useGame()

  useEffect(() => {
    const route = pathname.replace(/\/$/, '') || '/'
    document.title = titles[route] ?? titles['/']
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    const viewport = window.visualViewport
    const source = viewport ?? window
    let previousHeight = viewport?.height ?? window.innerHeight

    function keepFieldVisible() {
      const height = viewport?.height ?? window.innerHeight
      const shrank = height < previousHeight
      previousHeight = height
      const field = document.activeElement
      if (!shrank || (viewport && viewport.scale !== 1)) return
      if (!(field instanceof HTMLTextAreaElement || (field instanceof HTMLInputElement && field.type === 'text'))) return

      const offset = viewport?.offsetTop ?? 0
      const { top, bottom } = field.getBoundingClientRect()
      if (top < offset || bottom > offset + height) {
        window.scrollBy(0, (top + bottom) / 2 - offset - height / 2)
      }
    }

    source.addEventListener('resize', keepFieldVisible)
    return () => source.removeEventListener('resize', keepFieldVisible)
  }, [])

  return (
    <>
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      {issue && (
        <p className="storage-notice" role="status">
          <CircleAlert size={19} aria-hidden="true" />
          {notices[issue]}
        </p>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/configurar" element={<Setup />} />
        <Route path="/jugar" element={<Game />} />
        <Route path="/resultados" element={<Results />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
