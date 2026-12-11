import { Link } from 'react-router'

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Conecta, inicio">
      <img src={import.meta.env.BASE_URL + 'conecta.svg'} width="38" height="38" alt="" />
      <span>conecta<span className="brand-period">.</span></span>
    </Link>
  )
}

export function PageHeader() {
  return (
    <header className="site-header">
      <Brand />
      <p>Juega. Comparte. Conecta.</p>
    </header>
  )
}
