import { Car, Fuel, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { photoUrl } from '../api'
import { Empty, Spinner } from '../components/ui'
import { fmtMoneyShort, fmtNum } from '../format'
import { useMe, useVehicles } from '../hooks'
import { plural, t } from '../i18n'
import { InboxRow, useInbox } from './ImportUpload'

export default function Garage() {
  const { data: me } = useMe()
  const { data: vehicles, isLoading } = useVehicles()
  const { data: inbox = [] } = useInbox()

  return (
    <>
      <div className="page-head" style={{ marginTop: 'calc(20px + env(safe-area-inset-top))' }}>
        <div>
          <p className="faint" style={{ margin: 0 }}>{t('Hi', 'Hallo')} {me?.displayName}</p>
          <h1 style={{ textTransform: 'uppercase' }}>Garage</h1>
        </div>
      </div>

      {inbox.length > 0 && (
        <div className="section" style={{ marginTop: 0, marginBottom: 20 }}>
          <h2>{plural(inbox.length, ['bill', 'Rechnung'], ['bills', 'Rechnungen'])} {t('to review', 'zu prüfen')}</h2>
          <div className="card list">
            {inbox.slice(0, 3).map(d => <InboxRow key={d.id} doc={d} vehicleName={vehicles?.find(v => v.id === d.vehicleId)?.name} />)}
          </div>
          {inbox.length > 3 && <Link to="/import" className="faint">{t('Show all', 'Alle anzeigen')}</Link>}
        </div>
      )}

      {isLoading && <div className="center"><Spinner /></div>}
      {vehicles?.length === 0 && (
        <div className="card">
          <Empty icon={<Car size={40} />} title={t('No cars yet', 'Noch keine Autos')}>
            <p>{t('Add your first car to start tracking mods and costs.', 'Leg dein erstes Auto an, um Mods und Kosten festzuhalten.')}</p>
            <Link to="/vehicles/new" className="btn btn-primary"><Plus size={18} /> {t('Add car', 'Auto hinzufügen')}</Link>
            <p style={{ marginTop: 14 }}><Link to="/import/tmm" className="link">{t('Coming from Track My Mods? Import your CSV exports', 'Du kommst von Track My Mods? CSV-Exporte importieren')}</Link></p>
          </Empty>
        </div>
      )}

      <div className="vehicle-grid">
        {vehicles?.map(v => (
          <div key={v.id} className="vehicle-card-wrap">
          <Link to={`/vehicles/${v.id}`} className="card vehicle-card">
            <div className="cover">
              {v.coverPhotoId ? <img src={photoUrl(v.coverPhotoId, 'full')} alt="" loading="lazy" /> : <Car size={48} />}
            </div>
            <div className="body">
              <div className="row" style={{ alignItems: 'baseline' }}>
                <div className="name grow">{v.name}</div>
                <div className="faint">{[v.year, v.make, v.model, v.badge].filter(Boolean).join(' ')}</div>
              </div>
              <div className="figures">
                <div className="figure"><div className="v">{v.stats.latestOdometer != null ? fmtNum(v.stats.latestOdometer) : '–'}</div><div className="k">km</div></div>
                <div className="figure"><div className="v">{fmtMoneyShort(v.stats.totalSpent)}</div><div className="k">{t('total', 'gesamt')}</div></div>
                {v.stats.avgConsumption != null
                  ? <div className="figure"><div className="v hi">{fmtNum(v.stats.avgConsumption, 1)}</div><div className="k">L/100 km</div></div>
                  : <div className="figure"><div className="v">{v.stats.modCount}</div><div className="k">Mods</div></div>}
              </div>
            </div>
          </Link>
          <Link to={`/vehicles/${v.id}/fuel/new`} className="quick-fuel" aria-label={t(`Add fill-up for ${v.name}`, `Tanken für ${v.name} eintragen`)}><Fuel size={18} /> {t('Fuel', 'Tanken')}</Link>
          </div>
        ))}
      </div>

      {!!vehicles?.length && (
        <Link to="/vehicles/new" className="fab"><Plus size={22} /> {t('Car', 'Auto')}</Link>
      )}
    </>
  )
}
