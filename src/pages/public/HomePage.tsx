import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore } from '@/stores/rental'
import { availableProperties, sortProperties, uniqueNeighborhoods } from '@/data/query'
import PropertyCard from '@/components/rn/PropertyCard'
import IconBase from '@/components/ui/IconBase'

const STEPS = [
  { icon: 'search', titleKey: 'home.step1Title', descKey: 'home.step1Desc' },
  { icon: 'file-signature', titleKey: 'home.step2Title', descKey: 'home.step2Desc' },
  { icon: 'key', titleKey: 'home.step3Title', descKey: 'home.step3Desc' },
]

const STATS = [
  { icon: 'building', valueKey: '1.2k+', labelKey: 'home.statsProperties' },
  { icon: 'users', valueKey: '980', labelKey: 'home.statsTenants' },
  { icon: 'percent', valueKey: '94%', labelKey: 'home.statsOccupancy' },
  { icon: 'check-circle', valueKey: '97%', labelKey: 'home.statsOnTime' },
]

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()
  const properties = useRentalStore((s) => s.properties)
  const setFilters = useRentalStore((s) => s.setPropertyFilters)
  const [query, setQuery] = useState('')

  const available = availableProperties(properties)
  const featured = sortProperties(available, 'relevance').slice(0, 6)
  const neighborhoods = uniqueNeighborhoods(available).slice(0, 6)

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    setFilters({ query })
    navigate('/imoveis')
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <IconBase name="key" size={14} /> {t('brand')}
            </span>
            <h1 className="mt-5 text-title-md font-bold text-heading sm:text-title-lg">{t('home.heroTitle')}</h1>
            <p className="mt-4 text-lg text-muted">{t('home.heroSubtitle')}</p>

            <form onSubmit={handleSearch} className="surface-card mt-8 flex flex-col gap-3 rounded-2xl border p-3 shadow-theme-md sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <IconBase name="search" size={18} />
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body"
                />
              </div>
              <button type="submit" className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <IconBase name="search" size={18} /> {t('home.searchCta')}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.labelKey} className="surface-card flex items-center gap-3 rounded-2xl border p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={s.icon} size={20} />
              </span>
              <div>
                <p className="text-xl font-bold text-heading">{s.valueKey}</p>
                <p className="text-xs text-muted">{t(s.labelKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-title-sm font-bold text-heading">{t('home.featuredTitle')}</h2>
            <p className="mt-1 text-muted">{t('home.featuredSubtitle')}</p>
          </div>
          <Link to="/imoveis" className="hidden shrink-0 items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 sm:flex">
            {t('home.viewAll')} <IconBase name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </section>

      {/* Neighborhoods */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-title-sm font-bold text-heading">{t('home.neighborhoodsTitle')}</h2>
          <p className="mt-1 text-muted">{t('home.neighborhoodsSubtitle')}</p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {neighborhoods.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => { setFilters({ neighborhood: n }); navigate('/imoveis') }}
                className="flex items-center gap-2 rounded-xl border border-themed px-4 py-3 text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
              >
                <IconBase name="map-pin" size={16} className="text-brand-500" /> {n}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.howTitle')}</h2>
          <p className="mt-1 text-muted">{t('home.howSubtitle')}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.titleKey} className="surface-card relative rounded-2xl border p-6">
              <span className="absolute right-5 top-5 text-3xl font-bold text-brand-100 dark:text-brand-500/20">{i + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={s.icon} size={24} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-heading">{t(s.titleKey)}</h3>
              <p className="mt-2 text-sm text-muted">{t(s.descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center shadow-theme-lg sm:px-16">
          <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
          <h2 className="relative text-title-sm font-bold text-white">{t('home.ctaTitle')}</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-brand-50">{t('home.ctaSubtitle')}</p>
          <Link
            to="/registro"
            className="relative mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="building" size={18} /> {t('home.ctaButton')}
          </Link>
        </div>
      </section>
    </div>
  )
}
