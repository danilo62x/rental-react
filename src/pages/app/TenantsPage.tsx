import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups } from '@/stores/rental'
import { chargesForContract } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Tenant } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import TenantCard from '@/components/rn/TenantCard'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import ChargeStatusPill from '@/components/rn/ChargeStatusPill'

export default function TenantsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('tenants.title'))

  const tenants = useRentalStore((s) => s.tenants)
  const charges = useRentalStore((s) => s.charges)
  const { contractCode, propertyTitle, contractById } = useLookups()
  const [selected, setSelected] = useState<Tenant | null>(null)

  const columns = useMemo<ColumnDef<Tenant, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('tenants.columnName'),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} size="sm" />
            <span className="font-medium text-heading">{row.original.name}</span>
          </div>
        ),
      },
      {
        id: 'contact',
        header: t('tenants.columnContact'),
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="text-body">{row.original.email}</p>
            <p className="text-muted">{row.original.phone}</p>
          </div>
        ),
      },
      { accessorKey: 'document', header: t('tenants.columnDocument') },
      {
        accessorKey: 'contractId',
        header: t('tenants.columnContract'),
        cell: ({ getValue }) => {
          const id = getValue() as number | null
          return id ? <Badge color="brand">{contractCode(id)}</Badge> : <Badge color="gray">{t('tenants.noContract')}</Badge>
        },
      },
      { accessorKey: 'since', header: t('tenants.columnSince'), cell: ({ getValue }) => formatDate(getValue() as string, lang) },
    ],
    [t, lang]
  )

  const contract = selected?.contractId ? contractById(selected.contractId) : undefined
  const tenantCharges = contract ? chargesForContract(charges, contract.id) : []

  return (
    <div>
      <PageHeader title={t('tenants.title')} subtitle={t('tenants.subtitle', { count: tenants.length })} />

      <DataTable columns={columns} data={tenants} onRowClick={(tn) => setSelected(tn)} />

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={t('tenants.detailTitle')} width="max-w-md">
        {selected && (
          <div className="space-y-5">
            <TenantCard tenant={selected} contractCode={selected.contractId ? contractCode(selected.contractId) : undefined} />
            {contract && (
              <div>
                <p className="mb-2 text-sm font-semibold text-heading">{propertyTitle(contract.propertyId)}</p>
                <ul className="divide-y divide-themed rounded-xl border border-themed">
                  {tenantCharges.slice(0, 5).map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <span className="text-sm text-body">{c.competency}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums text-body">{formatCurrency(c.amount, lang)}</span>
                        <ChargeStatusPill status={c.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  )
}
