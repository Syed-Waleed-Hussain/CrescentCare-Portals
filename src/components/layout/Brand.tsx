import { Link } from 'react-router-dom'
import { routes } from '../../data/roles'

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to={routes.home} className="brand" aria-label="CrescentCare home">
    <img className="brand-light" src="/crescent.svg" width="36" height="36" alt="" />
    <img className="brand-dark" src="/crescent-dark.svg" width="36" height="36" alt="" />
    {!compact && <span>Crescent<span>Care</span></span>}
  </Link>
}
