import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups } from '@/stores/rental'
import {
  computeMetrics,
  countByType,
  countByStatus,
  receivableSeries,
  upcomingDue,
  recentContracts,
} from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/rn/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import ChargeStatusPill from '@/components/rn/ChargeStatusPill'
import ContractStatusPill from '@/components/rn/ContractStatusPill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('dashboard.title'))

  const properties = useRentalStore((s) => s.properties)
  const contracts = useRentalStore((s) => s.contracts)
  const charges = useRentalStore((s) => s.charges)
  const owners = useRentalStore((s) => s.owners)
  const { propertyTitle, contractTenantName, tenantName } = useLookups()

  const ownerFeePct = (id: number) => owners.find((o) => o.id === id)?.feePct ?? 10

  const metrics = useMemo(
    () => computeMetrics(properties, contracts, charges, ownerFeePct),
    [properties, contracts, charges, owners]
  )
  const series = useMemo(() => receivableSeries(charges), [charges])
  const byType = useMemo(() => countByType(properties), [properties])
  const status = useMemo(() => countByStatus(properties), [properties])
  const upcoming = useMemo(() => upcomingDue(charges).slice(0, 6), [charges])
  const recent = useMemo(() => recentContracts(contracts, 5), [contracts])

  const months = series.map((p) => new Date(p.month).toLocaleDateString(lang, { month: 'short' }))

  const areaOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: months },
    yaxis: { labels: { formatter: (v) => formatCurrency(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
  }

  const donutOptions: ApexOptions = {
    labels: byType.map((s) => t(`types.${s.type}`)),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
  }

  const occRadial: ApexOptions = {
    labels: [t('dashboard.occupancy')],
    plotOptions: { radialBar: { hollow: { size: '62%' }, dataLabels: { value: { formatter: (v) => `${v}%`, fontSize: '22px' } } } },
  }

  return (
    <div>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.activeContracts')} value={String(metrics.activeContracts)} icon="file-signature" accent="brand" trend="up" trendValue="+3" />
        <KpiCard title={t('dashboard.occupancy')} value={`${metrics.occupancyRate.toFixed(0)}%`} icon="percent" accent="success" trend="up" trendValue="+2%" />
        <KpiCard title={t('dashboard.receivable')} value={formatCurrency(metrics.receivableOpen, lang)} icon="banknote" accent="info" hint={`${metrics.overdueCount} ${t('dashboard.openCharges')}`} />
        <KpiCard title={t('dashboard.defaultRate')} value={`${metrics.defaultRate.toFixed(1)}%`} icon="alert-triangle" accent="error" trend="down" trendValue="-0.4%" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-heading">{t('dashboard.receiptsTitle')}</h3>
              <p className="text-xs text-muted">{t('dashboard.receiptsSubtitle')}</p>
            </div>
            <span className="rounded-lg bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-600 dark:bg-brand-500/15">
              {formatCurrency(metrics.monthPayout, lang)} · {t('dashboard.monthPayout')}
            </span>
          </div>
          <ApexChart
            type="area"
            height={300}
            series={[
              { name: t('dashboard.received'), data: series.map((p) => Math.round(p.received)) },
              { name: t('dashboard.expected'), data: series.map((p) => Math.round(p.expected)) },
            ]}
            options={areaOptions}
          />
        </div>

        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="mb-2 text-base font-semibold text-heading">{t('dashboard.occupancyTitle')}</h3>
          <ApexChart type="radialBar" height={260} series={[Number(metrics.occupancyRate.toFixed(0))]} options={occRadial} />
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
              <span className="text-muted">{t('propertyStatus.alugado')}</span><span className="font-semibold text-body">{status.alugado}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
              <span className="text-muted">{t('propertyStatus.disponivel')}</span><span className="font-semibold text-body">{status.disponivel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="mb-2 text-base font-semibold text-heading">{t('dashboard.byTypeTitle')}</h3>
          <ApexChart type="donut" height={280} series={byType.map((s) => s.count)} options={donutOptions} />
        </div>

        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
            <Link to="/app/cobrancas" className="text-xs font-medium text-brand-600 hover:text-brand-700">{t('dashboard.viewAll')}</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">{t('dashboard.upcomingEmpty')}</p>
          ) : (
            <ul className="divide-y divide-themed">
              {upcoming.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{contractTenantName(c.contractId)}</p>
                    <p className="text-xs text-muted">{t('dashboard.dueOn', { date: formatDate(c.dueDate, lang) })}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums text-body">{formatCurrency(c.amount, lang)}</span>
                    <ChargeStatusPill status={c.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentTitle')}</h3>
            <Link to="/app/contratos" className="text-xs font-medium text-brand-600 hover:text-brand-700">{t('dashboard.viewAll')}</Link>
          </div>
          <ul className="divide-y divide-themed">
            {recent.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name="file-text" size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{tenantName(c.tenantId)}</p>
                    <p className="truncate text-xs text-muted">{propertyTitle(c.propertyId)}</p>
                  </div>
                </div>
                <ContractStatusPill status={c.status} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
