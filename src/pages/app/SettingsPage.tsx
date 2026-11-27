import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'

const inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const labelCls = 'mb-1.5 block text-sm font-medium text-heading'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notify = useUiStore((s) => s.notifySuccess)
  const [active, setActive] = useState(0)

  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', role: user?.role ?? '' })
  const [agency, setAgency] = useState({ name: user?.agency ?? 'Imobiliária Quinelato', doc: '12.345.678/0001-90', address: 'Av. Paulista, 1000 — São Paulo, SP' })
  const [payouts, setPayouts] = useState({ day: 10, auto: true, fee: 10 })
  const [notif, setNotif] = useState({ email: true, newCharge: true, overdue: true, maintenance: false })

  function save() {
    updateProfile({ name: profile.name, email: profile.email, phone: profile.phone, agency: agency.name })
    notify(t('settings.saved'))
  }

  const SaveBar = (
    <div className="mt-6 flex justify-end">
      <button type="button" onClick={save} className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  const tabs = [
    {
      label: t('settings.tabProfile'),
      icon: 'user',
      content: (
        <div className="max-w-xl space-y-4">
          <div><label className={labelCls}>{t('settings.profileName')}</label><input className={inputCls} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
          <div><label className={labelCls}>{t('settings.profileEmail')}</label><input className={inputCls} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>{t('settings.profilePhone')}</label><input className={inputCls} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
            <div><label className={labelCls}>{t('settings.profileRole')}</label><input className={inputCls} value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} /></div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-themed px-4 py-3">
            <span className="text-sm font-medium text-body">{t('settings.darkMode')}</span>
            <SwitchToggle checked={darkMode} onChange={setDarkMode} />
          </div>
          {SaveBar}
        </div>
      ),
    },
    {
      label: t('settings.tabAgency'),
      icon: 'building',
      content: (
        <div className="max-w-xl space-y-4">
          <div><label className={labelCls}>{t('settings.agencyName')}</label><input className={inputCls} value={agency.name} onChange={(e) => setAgency({ ...agency, name: e.target.value })} /></div>
          <div><label className={labelCls}>{t('settings.agencyDoc')}</label><input className={inputCls} value={agency.doc} onChange={(e) => setAgency({ ...agency, doc: e.target.value })} /></div>
          <div><label className={labelCls}>{t('settings.agencyAddress')}</label><input className={inputCls} value={agency.address} onChange={(e) => setAgency({ ...agency, address: e.target.value })} /></div>
          {SaveBar}
        </div>
      ),
    },
    {
      label: t('settings.tabPayouts'),
      icon: 'banknote',
      content: (
        <div className="max-w-xl space-y-4">
          <h3 className="text-sm font-semibold text-heading">{t('settings.payoutsTitle')}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>{t('settings.payoutDay')}</label><input type="number" className={inputCls} value={payouts.day} onChange={(e) => setPayouts({ ...payouts, day: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>{t('settings.payoutFee')}</label><input type="number" className={inputCls} value={payouts.fee} onChange={(e) => setPayouts({ ...payouts, fee: Number(e.target.value) })} /></div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-themed px-4 py-3">
            <span className="text-sm font-medium text-body">{t('settings.payoutAuto')}</span>
            <SwitchToggle checked={payouts.auto} onChange={(v) => setPayouts({ ...payouts, auto: v })} />
          </div>
          {SaveBar}
        </div>
      ),
    },
    {
      label: t('settings.tabNotifications'),
      icon: 'bell',
      content: (
        <div className="max-w-xl space-y-3">
          {([
            ['email', t('settings.notifEmail')],
            ['newCharge', t('settings.notifNewCharge')],
            ['overdue', t('settings.notifOverdue')],
            ['maintenance', t('settings.notifMaintenance')],
          ] as const).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between rounded-lg border border-themed px-4 py-3">
              <span className="text-sm font-medium text-body">{label}</span>
              <SwitchToggle checked={notif[key]} onChange={(v) => setNotif({ ...notif, [key]: v })} />
            </div>
          ))}
          {SaveBar}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-5">
        <Tabs tabs={tabs} value={active} onChange={setActive} />
      </div>
    </div>
  )
}
