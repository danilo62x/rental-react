import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import IconBase from '@/components/ui/IconBase'

export default function NotFoundPage() {
  const { t } = useTranslation()
  usePageTitle(t('notFound.title'))
  const isAuth = useAuthStore((s) => s.user !== null)

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <p className="text-7xl font-bold text-brand-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-heading">{t('notFound.title')}</h1>
      <p className="mt-2 max-w-md text-muted">{t('notFound.desc')}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="home" size={18} /> {t('notFound.home')}
        </Link>
        {isAuth && (
          <Link to="/app" className="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            <IconBase name="dashboard" size={18} /> {t('notFound.dashboard')}
          </Link>
        )}
      </div>
    </div>
  )
}
