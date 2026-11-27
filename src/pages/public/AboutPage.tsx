import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'shield-check', titleKey: 'about.v1Title', descKey: 'about.v1Desc' },
  { icon: 'zap', titleKey: 'about.v2Title', descKey: 'about.v2Desc' },
  { icon: 'heart', titleKey: 'about.v3Title', descKey: 'about.v3Desc' },
]

const STATS = [
  { value: '12', labelKey: 'about.statsYears' },
  { value: '1.2k+', labelKey: 'about.statsProperties' },
  { value: '18', labelKey: 'about.statsCities' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  return (
    <div>
      <section className="relative overflow-hidden border-b border-themed">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h1 className="text-title-md font-bold text-heading">{t('about.title')}</h1>
          <p className="mt-4 text-lg text-muted">{t('about.subtitle')}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-title-sm font-bold text-heading">{t('about.missionTitle')}</h2>
            <p className="mt-4 text-muted">{t('about.missionText')}</p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {STATS.map((s) => (
                <div key={s.labelKey} className="surface-card rounded-2xl border p-5 text-center">
                  <p className="text-2xl font-bold text-brand-600">{s.value}</p>
                  <p className="mt-1 text-xs text-muted">{t(s.labelKey)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl">
            <img src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=720&h=520&fit=crop&q=70&auto=format" alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-title-sm font-bold text-heading">{t('about.values')}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.titleKey} className="rounded-2xl border border-themed p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={v.icon} size={24} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-heading">{t(v.titleKey)}</h3>
                <p className="mt-2 text-sm text-muted">{t(v.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
