import { useTranslation } from 'react-i18next'
import { useRentalStore } from '@/stores/rental'
import { uniqueNeighborhoods, type PropertyFilters } from '@/data/query'
import type { PropertyType } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

const selectClass = 'focus-ring h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const TYPES: PropertyType[] = ['apartamento', 'casa', 'comercial']
const BEDROOMS = [1, 2, 3, 4]

/** Public listings sidebar filter, wired to the persisted rn-rental filters. */
export default function FilterBar() {
  const { t } = useTranslation()
  const properties = useRentalStore((s) => s.properties)
  const filters = useRentalStore((s) => s.propertyFilters)
  const setFilters = useRentalStore((s) => s.setPropertyFilters)
  const reset = useRentalStore((s) => s.resetPropertyFilters)

  const update = (patch: Partial<PropertyFilters>) => setFilters(patch)
  const neighborhoods = uniqueNeighborhoods(properties)

  return (
    <div className="surface-card space-y-5 rounded-2xl border p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
          <IconBase name="sliders" size={16} /> {t('listings.filters')}
        </h3>
        <button
          type="button"
          onClick={reset}
          className="text-xs font-medium text-muted transition hover:text-brand-600"
        >
          {t('listings.clear')}
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">{t('common.search')}</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
            placeholder={t('home.searchPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">{t('listings.type')}</label>
        <select className={selectClass} value={filters.type} onChange={(e) => update({ type: e.target.value as PropertyType | '' })}>
          <option value="">{t('listings.anyType')}</option>
          {TYPES.map((tp) => (
            <option key={tp} value={tp}>{t(`types.${tp}`)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">{t('listings.neighborhood')}</label>
        <select className={selectClass} value={filters.neighborhood} onChange={(e) => update({ neighborhood: e.target.value })}>
          <option value="">{t('listings.anyNeighborhood')}</option>
          {neighborhoods.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">{t('listings.rentRange')}</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={filters.minRent ?? ''}
            onChange={(e) => update({ minRent: e.target.value ? Number(e.target.value) : null })}
            placeholder={t('listings.minRent')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            value={filters.maxRent ?? ''}
            onChange={(e) => update({ maxRent: e.target.value ? Number(e.target.value) : null })}
            placeholder={t('listings.maxRent')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">{t('listings.bedrooms')}</label>
        <select className={selectClass} value={filters.bedrooms ?? ''} onChange={(e) => update({ bedrooms: e.target.value ? Number(e.target.value) : null })}>
          <option value="">{t('listings.anyBedrooms')}</option>
          {BEDROOMS.map((b) => (
            <option key={b} value={b}>{b}+</option>
          ))}
        </select>
      </div>
    </div>
  )
}
