import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore } from '@/stores/rental'
import { availableProperties, filterProperties, paginate, sortProperties, type SortKey } from '@/data/query'
import PropertyCard from '@/components/rn/PropertyCard'
import FilterBar from '@/components/rn/FilterBar'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const PAGE_SIZE = 9

export default function ListingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('listings.title'))
  const properties = useRentalStore((s) => s.properties)
  const filters = useRentalStore((s) => s.propertyFilters)
  const reset = useRentalStore((s) => s.resetPropertyFilters)
  const [sort, setSort] = useState<SortKey>('relevance')
  const [page, setPage] = useState(1)
  const [mobileFilters, setMobileFilters] = useState(false)

  const result = useMemo(() => {
    const base = availableProperties(properties)
    const filtered = filterProperties(base, filters)
    const sorted = sortProperties(filtered, sort)
    return paginate(sorted, page, PAGE_SIZE)
  }, [properties, filters, sort, page])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">{t('listings.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('listings.subtitle', { count: result.total })}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilters((s) => !s)}
            className="flex h-10 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body lg:hidden"
          >
            <IconBase name="sliders" size={16} /> {t('listings.filters')}
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          >
            <option value="relevance">{t('listings.sortRelevance')}</option>
            <option value="rent-asc">{t('listings.sortRentAsc')}</option>
            <option value="rent-desc">{t('listings.sortRentDesc')}</option>
            <option value="area-desc">{t('listings.sortAreaDesc')}</option>
            <option value="recent">{t('listings.sortRecent')}</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className={`${mobileFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-20">
            <FilterBar />
          </div>
        </aside>

        <div>
          {result.items.length === 0 ? (
            <EmptyState
              icon="building"
              title={t('listings.empty')}
              description={t('listings.emptyDesc')}
              action={
                <button onClick={reset} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {t('listings.clear')}
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
              <div className="mt-8">
                <Pagination page={result.page} pageCount={result.pageCount} total={result.total} pageSize={PAGE_SIZE} onChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
