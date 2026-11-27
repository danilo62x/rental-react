import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups } from '@/stores/rental'
import { useUiStore } from '@/stores/ui'
import { filterCharges, liveChargeStatus, openTotal, overdueTotal, uniqueCompetencies } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Charge, ChargeStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ChargeStatusPill from '@/components/rn/ChargeStatusPill'
import IconBase from '@/components/ui/IconBase'

const STATUSES: ChargeStatus[] = ['paga', 'pendente', 'atrasada']
const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

export default function ChargesPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('charges.title'))

  const charges = useRentalStore((s) => s.charges)
  const contracts = useRentalStore((s) => s.contracts)
  const tenants = useRentalStore((s) => s.tenants)
  const filters = useRentalStore((s) => s.chargeFilters)
  const setFilters = useRentalStore((s) => s.setChargeFilters)
  const markPaid = useRentalStore((s) => s.markChargePaid)
  const generate = useRentalStore((s) => s.generateCharges)
  const notify = useUiStore((s) => s.notifySuccess)
  const { contractCode, contractTenantName } = useLookups()

  const competencies = useMemo(() => uniqueCompetencies(charges), [charges])
  const rows = useMemo(
    () => filterCharges(charges, filters, contractCode, contractTenantName),
    [charges, filters, contracts, tenants]
  )

  const received = useMemo(() => charges.filter((c) => liveChargeStatus(c) === 'paga').reduce((s, c) => s + c.amount, 0), [charges])
  const open = useMemo(() => openTotal(charges), [charges])
  const overdue = useMemo(() => overdueTotal(charges), [charges])

  function handleGenerate() {
    const n = generate()
    if (n > 0) notify(t('charges.generated', { count: n }))
    else notify(t('charges.generatedNone'))
  }

  const columns = useMemo<ColumnDef<Charge, any>[]>(
    () => [
      { accessorKey: 'competency', header: t('charges.columnCompetency'), cell: ({ getValue }) => <span className="font-medium text-heading">{getValue() as string}</span> },
      { accessorKey: 'contractId', header: t('charges.columnContract'), cell: ({ getValue }) => contractCode(getValue() as number) },
      { id: 'tenant', header: t('charges.columnTenant'), enableSorting: false, cell: ({ row }) => contractTenantName(row.original.contractId) },
      { accessorKey: 'dueDate', header: t('charges.columnDue'), cell: ({ getValue }) => formatDate(getValue() as string, lang) },
      { accessorKey: 'amount', header: t('charges.columnAmount'), cell: ({ getValue }) => <span className="font-semibold tabular-nums text-body">{formatCurrency(getValue() as number, lang)}</span> },
      { accessorKey: 'status', header: t('charges.columnStatus'), cell: ({ row }) => <ChargeStatusPill status={liveChargeStatus(row.original)} /> },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) =>
          liveChargeStatus(row.original) !== 'paga' ? (
            <button
              type="button"
              onClick={() => { markPaid(row.original.id); notify(t('charges.paid')) }}
              className="flex items-center gap-1.5 rounded-lg bg-success-50 px-2.5 py-1.5 text-xs font-medium text-success-700 transition hover:bg-success-100 dark:bg-success-500/15 dark:text-success-500"
            >
              <IconBase name="check" size={14} /> {t('charges.markPaid')}
            </button>
          ) : (
            <span className="text-xs text-muted">—</span>
          ),
      },
    ],
    [t, lang]
  )

  return (
    <div>
      <PageHeader
        title={t('charges.title')}
        subtitle={t('charges.subtitle')}
        action={
          <button
            type="button"
            onClick={handleGenerate}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="receipt" size={18} /> {t('charges.generate')}
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('charges.summaryReceived')}</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-success-600">{formatCurrency(received, lang)}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('charges.summaryOpen')}</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-warning-600">{formatCurrency(open, lang)}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('charges.summaryOverdue')}</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-error-500">{formatCurrency(overdue, lang)}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className={selectClass} value={filters.competency} onChange={(e) => setFilters({ competency: e.target.value })}>
          <option value="">{t('charges.allCompetencies')}</option>
          {competencies.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className={selectClass} value={filters.status} onChange={(e) => setFilters({ status: e.target.value as ChargeStatus | '' })}>
          <option value="">{t('common.all')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`chargeStatus.${s}`)}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={12} />
    </div>
  )
}
