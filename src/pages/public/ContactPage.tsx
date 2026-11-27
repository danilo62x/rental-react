import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    notify(t('contact.sent'))
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  const inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
  const info = [
    { icon: 'map-pin', value: t('contact.address') },
    { icon: 'phone', value: t('contact.phone') },
    { icon: 'mail', value: t('contact.emailValue') },
    { icon: 'clock', value: t('contact.hours') },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-2 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl border p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.name')}</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.email')}</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.subject')}</label>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.message')}</label>
            <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body" />
          </div>
          <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="mail" size={16} /> {t('contact.send')}
          </button>
        </form>

        <aside className="surface-card h-fit rounded-2xl border p-6">
          <h2 className="text-base font-semibold text-heading">{t('contact.infoTitle')}</h2>
          <ul className="mt-4 space-y-4">
            {info.map((i) => (
              <li key={i.icon} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={i.icon} size={16} />
                </span>
                <span className="text-sm text-body">{i.value}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
