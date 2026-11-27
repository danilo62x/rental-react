import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { photoUrl } from '@/data/mock'
import type { Property } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import SpecPill from './SpecPill'
import PropertyStatusPill from './PropertyStatusPill'

interface Props {
  property: Property
}

export default function PropertyCard({ property: p }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <article className="surface-card group overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <Link to={`/imoveis/${p.slug}`}>
          <img
            src={photoUrl(p.slug, 1, 600, 450)}
            alt={p.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-gray-700 backdrop-blur dark:bg-gray-900/80 dark:text-gray-200">
            {t(`types.${p.type}`)}
          </span>
          {p.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-500 px-2.5 py-1 text-xs font-medium text-white">
              <IconBase name="star" size={12} />
            </span>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <PropertyStatusPill status={p.status} />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-lg font-bold text-heading">
            {formatCurrency(p.rent, lang)}
            <span className="text-sm font-normal text-muted">{t('common.perMonth')}</span>
          </p>
        </div>

        <Link to={`/imoveis/${p.slug}`} className="mt-1 block">
          <h3 className="line-clamp-1 text-base font-semibold text-heading transition group-hover:text-brand-600">{p.title}</h3>
        </Link>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <IconBase name="map-pin" size={14} />
          <span className="line-clamp-1">{p.neighborhood}, {p.city}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-themed pt-3">
          {p.type !== 'comercial' && <SpecPill icon="bed" value={p.bedrooms} />}
          <SpecPill icon="bath" value={p.bathrooms} />
          {p.parking > 0 && <SpecPill icon="car" value={p.parking} />}
          <SpecPill icon="ruler" value={`${p.area} m²`} />
        </div>
      </div>
    </article>
  )
}
