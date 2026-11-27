import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore } from '@/stores/rental'
import { useUiStore } from '@/stores/ui'
import { findBySlug, similarProperties } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import Gallery from '@/components/rn/Gallery'
import SpecPill from '@/components/rn/SpecPill'
import PropertyStatusPill from '@/components/rn/PropertyStatusPill'
import PropertyCard from '@/components/rn/PropertyCard'
import Breadcrumb from '@/components/ui/Breadcrumb'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'

export default function PropertyDetailPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug } = useParams()
  const properties = useRentalStore((s) => s.properties)
  const notify = useUiStore((s) => s.notifySuccess)

  const property = useMemo(() => findBySlug(properties, slug ?? ''), [properties, slug])
  const similar = useMemo(() => (property ? similarProperties(properties, property) : []), [properties, property])

  usePageTitle(property?.title)

  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="building"
          title={t('detail.unavailable')}
          action={
            <Link to="/imoveis" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('detail.backToListings')}
            </Link>
          }
        />
      </div>
    )
  }

  const total = property.rent + property.condo + property.iptu

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    notify(t('detail.sent'))
    setForm({ name: '', email: '', phone: '', message: '' })
  }

  const inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Breadcrumb
          items={[
            { label: t('nav.home'), href: '/', icon: 'home' },
            { label: t('nav.listings'), href: '/imoveis' },
            { label: property.title },
          ]}
        />
      </div>

      <Gallery slug={property.slug} count={property.photos} alt={property.title} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-muted dark:bg-gray-800">
              {t(`types.${property.type}`)}
            </span>
            <PropertyStatusPill status={property.status} />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-heading">{property.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-muted">
            <IconBase name="map-pin" size={16} /> {property.address} — {property.neighborhood}, {property.city}/{property.state}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-y border-themed py-5">
            {property.type !== 'comercial' && (
              <div className="flex items-center gap-2"><IconBase name="bed" size={20} className="text-brand-500" /><span className="text-sm text-body">{property.bedrooms} {t('detail.bedrooms')}</span></div>
            )}
            <div className="flex items-center gap-2"><IconBase name="bath" size={20} className="text-brand-500" /><span className="text-sm text-body">{property.bathrooms} {t('detail.bathrooms')}</span></div>
            <div className="flex items-center gap-2"><IconBase name="car" size={20} className="text-brand-500" /><span className="text-sm text-body">{property.parking} {t('detail.parking')}</span></div>
            <div className="flex items-center gap-2"><IconBase name="ruler" size={20} className="text-brand-500" /><span className="text-sm text-body">{property.area} m²</span></div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-heading">{t('detail.overview')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{property.description}</p>
          </div>

          {property.amenities.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold text-heading">{t('detail.amenities')}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm text-body">
                    <IconBase name="check" size={14} className="text-success-500" /> {t(`amenities.${a}`)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-heading">{t('detail.location')}</h2>
            <div className="mt-3 flex h-56 items-center justify-center rounded-2xl border border-themed bg-gray-100 text-muted dark:bg-gray-800">
              <span className="flex items-center gap-2 text-sm"><IconBase name="map" size={20} /> {property.neighborhood}, {property.city}</span>
            </div>
          </div>
        </div>

        {/* Sidebar: values + interest */}
        <aside className="space-y-6">
          <div className="surface-card rounded-2xl border p-5 lg:sticky lg:top-20">
            <p className="text-2xl font-bold text-heading">
              {formatCurrency(property.rent, lang)}<span className="text-base font-normal text-muted">{t('common.perMonth')}</span>
            </p>
            <dl className="mt-4 space-y-2 border-t border-themed pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">{t('detail.rent')}</dt><dd className="font-medium text-body">{formatCurrency(property.rent, lang)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t('detail.condo')}</dt><dd className="font-medium text-body">{formatCurrency(property.condo, lang)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t('detail.iptu')}</dt><dd className="font-medium text-body">{formatCurrency(property.iptu, lang)}</dd></div>
              <div className="flex justify-between border-t border-themed pt-2"><dt className="font-semibold text-heading">{t('detail.total')}</dt><dd className="font-bold text-brand-600">{formatCurrency(total, lang)}</dd></div>
            </dl>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-t border-themed pt-5">
              <h3 className="text-sm font-semibold text-heading">{t('detail.interestTitle')}</h3>
              <p className="text-xs text-muted">{t('detail.interestSubtitle')}</p>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('detail.name')} className={inputCls} />
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t('detail.email')} className={inputCls} />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t('detail.phone')} className={inputCls} />
              <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t('detail.messagePlaceholder')} rows={3} className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body" />
              <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
                <IconBase name="mail" size={16} /> {t('detail.send')}
              </button>
            </form>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-xl font-bold text-heading">{t('detail.similar')}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
