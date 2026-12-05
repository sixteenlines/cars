import { Car, FileText, Fuel, UserRound } from 'lucide-react'
import { Navigate, NavLink, useLocation } from 'react-router-dom'
import { useVehicles } from '../hooks'
import { t } from '../i18n'
import { useInbox } from '../pages/ImportUpload'
import { Empty, Spinner } from './ui'

const LAST_VEHICLE = 'lastVehicleId'

/** Remembers the car last looked at, so the Tanken tab opens the right one. Storage may be unavailable: then it's just not remembered. */
export function rememberVehicle(id: number) {
  try { localStorage.setItem(LAST_VEHICLE, String(id)) } catch { /* private mode */ }
}
function lastVehicle(): number | null {
  try { return Number(localStorage.getItem(LAST_VEHICLE)) || null } catch { return null }
}

/** Which tab a path belongs to. Car pages count as Garage, except their fuel form. */
function section(path: string) {
  if (path === '/fuel' || /^\/vehicles\/\d+\/fuel\//.test(path) || path.startsWith('/fuel/')) return 'fuel'
  if (path === '/settings' || path === '/admin' || path === '/import/tmm') return 'profile'
  if (path.startsWith('/import')) return 'bills'
  return 'garage'
}

/** Bottom tab bar on phones, sidebar on desktop (same links, CSS decides). */
export function Nav() {
  const { pathname } = useLocation()
  const { data: inbox = [] } = useInbox()
  const current = section(pathname)
  const toReview = inbox.filter(d => d.status !== 'Imported').length
  const link = (key: string, to: string, icon: React.ReactNode, label: string, badge?: number) => (
    <NavLink to={to} className={`nav-link${current === key ? ' active' : ''}`} aria-current={current === key ? 'page' : undefined}>
      {icon}<span>{label}</span>
      {!!badge && <span className="badge" aria-label={t(`${badge} to review`, `${badge} zu prüfen`)}>{badge}</span>}
    </NavLink>
  )
  return (
    <nav className="nav" aria-label={t('Main', 'Hauptmenü')}>
      <div className="nav-brand"><img src="/icon-192.png?v=3" alt="" /> Car Tracker</div>
      {link('garage', '/', <Car size={22} />, 'Garage')}
      {link('fuel', '/fuel', <Fuel size={22} />, t('Fuel', 'Tanken'))}
      {link('bills', '/import', <FileText size={22} />, t('Bills', 'Rechnungen'), toReview)}
      <div className="nav-sep" />
      {link('profile', '/settings', <UserRound size={22} />, t('Profile', 'Profil'))}
    </nav>
  )
}

/** The Tanken tab: straight into the fuel form of the last used car (or the only one). */
export function FuelShortcut() {
  const { data: vehicles, isLoading } = useVehicles()
  if (isLoading || !vehicles) return <div className="center"><Spinner /></div>
  if (vehicles.length === 0) return <Empty title={t('Add a car first.', 'Leg zuerst ein Auto an.')} />
  const last = lastVehicle()
  const id = vehicles.find(v => v.id === last)?.id ?? vehicles[0].id
  return <Navigate to={`/vehicles/${id}/fuel/new`} replace />
}
