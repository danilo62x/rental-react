import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import AuthShell from './AuthShell'

export default function RegisterPage() {
  const { t } = useTranslation()
  usePageTitle(t('auth.registerTitle'))
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const register = useAuthStore((s) => s.register)
  const notify = useUiStore((s) => s.notifySuccess)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    const ok = await register(name, email, password)
    setLoading(false)
    if (ok) {
      notify(t('auth.registerSuccess'))
      navigate('/app')
    }
  }

  const inputCls =
    'h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900'

  return (
    <AuthShell
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-brand-500 hover:text-brand-600">{t('auth.loginCta')}</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">{t('auth.name')}</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><IconBase name="user" size={18} /></span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className={inputCls} />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">{t('auth.email')}</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><IconBase name="mail" size={18} /></span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className={inputCls} />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">{t('auth.password')}</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><IconBase name="lock" size={18} /></span>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={inputCls} />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
        >
          {loading ? t('auth.loggingIn') : t('auth.registerCta')}
        </button>
      </form>
    </AuthShell>
  )
}
