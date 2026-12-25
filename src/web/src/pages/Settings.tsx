import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FileSpreadsheet, LogOut, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api, type Me } from '../api'
import { ErrorText, Field, TopBar } from '../components/ui'
import { keys, useMe } from '../hooks'
import { browserLang, t, useLang, type Lang } from '../i18n'

export default function Settings() {
  const { data: me } = useMe()
  const { setAccountLang } = useLang()
  const qc = useQueryClient()
  const navigate = useNavigate()

  const saveLang = useMutation({
    mutationFn: (language: Lang | null) => api.put<Me>('/auth/settings', { language }),
    onSuccess: updated => { setAccountLang(updated.language); qc.setQueryData(keys.me, updated) },
  })

  const saveModel = useMutation({
    mutationFn: (model: string) => api.put<Me>('/auth/ai-model', { model }),
    onSuccess: updated => qc.setQueryData(keys.me, updated),
  })

  const logout = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => { qc.clear(); navigate('/login') },
  })

  if (!me) return null
  const auto = browserLang() === 'de' ? 'Deutsch' : 'English'

  return (
    <>
      <TopBar title={t('Profile', 'Profil')} />
      <div className="form" style={{ marginTop: 8 }}>
        <div className="card card-pad">
          <dl className="kv" style={{ margin: 0 }}>
            <dt>{t('Name', 'Name')}</dt><dd>{me.displayName}</dd>
            <dt>{t('Email', 'E-Mail')}</dt><dd style={{ overflowWrap: 'anywhere' }}>{me.email}</dd>
          </dl>
        </div>

        <Field label={t('Language', 'Sprache')}
          hint={t('“Automatic” follows your phone or browser. Saved to your account, so it applies on every device.',
            '„Automatisch“ richtet sich nach deinem Handy bzw. Browser. Wird in deinem Konto gespeichert und gilt auf allen Geräten.')}>
          <select value={me.language ?? ''} disabled={saveLang.isPending}
            onChange={e => saveLang.mutate((e.target.value || null) as Lang | null)}>
            <option value="">{t('Automatic', 'Automatisch')} ({auto})</option>
            <option value="de">Deutsch</option>
            <option value="en">English</option>
          </select>
        </Field>
        <ErrorText error={saveLang.error} />

        <Field label={t('AI for photos and bills', 'KI für Fotos und Rechnungen')}
          hint={t('Reads pump photos, receipts and bills. If Luna often gets numbers wrong, switch to Terra.',
            'Liest Tankfotos, Belege und Rechnungen. Wenn Luna öfter falsche Werte erkennt, wechsle zu Terra.')}>
          <select value={me.aiModel ?? 'luna'} disabled={saveModel.isPending} onChange={e => saveModel.mutate(e.target.value)}>
            <option value="luna">{t('Luna (standard)', 'Luna (Standard)')}</option>
            <option value="terra">{t('Terra (more accurate)', 'Terra (genauer)')}</option>
          </select>
        </Field>
        <ErrorText error={saveModel.error} />

        {me.isAdmin && (
          <Link to="/admin" className="btn btn-block" style={{ marginTop: 16 }}>
            <Users size={18} /> {t('Users & invites', 'Nutzer & Einladungen')}
          </Link>
        )}

        <Link to="/import/tmm" className="btn btn-block" style={{ marginTop: me.isAdmin ? 0 : 16 }}>
          <FileSpreadsheet size={18} /> {t('Import from Track My Mods', 'Import aus Track My Mods')}
        </Link>

        <button type="button" className="btn btn-block" disabled={logout.isPending} onClick={() => logout.mutate()}>
          <LogOut size={18} /> {t('Sign out', 'Abmelden')}
        </button>
        <ErrorText error={logout.error} />
      </div>
    </>
  )
}
