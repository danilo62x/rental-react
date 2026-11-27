import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups, type ContractDraft } from '@/stores/rental'
import { useUiStore } from '@/stores/ui'
import { availableProperties, chargesForContract, filterContracts } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Contract, ContractStatus, Guarantee, RentIndex } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import ModalBase from '@/components/ui/ModalBase'
import ContractStatusPill from '@/components/rn/ContractStatusPill'
import ChargeStatusPill from '@/components/rn/ChargeStatusPill'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const STATUSES: ContractStatus[] = ['ativo', 'atraso', 'encerrado']
const INDEXES: RentIndex[] = ['IGPM', 'IPCA', 'INCC']
const GUARANTEES: Guarantee[] = ['fiador', 'caucao', 'seguro', 'titulo']
const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

export default function ContractsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('contracts.title'))

  const contracts = useRentalStore((s) => s.contracts)
  const properties = useRentalStore((s) => s.properties)
  const tenants = useRentalStore((s) => s.tenants)
  const charges = useRentalStore((s) => s.charges)
  const filters = useRentalStore((s) => s.contractFilters)
  const setFilters = useRentalStore((s) => s.setContractFilters)
  const createContract = useRentalStore((s) => s.createContract)
  const notify = useUiStore((s) => s.notifySuccess)
  const { propertyTitle, tenantName, ownerName, propertyById } = useLookups()

  const [selected, setSelected] = useState<Contract | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const rows = useMemo(
    () => filterContracts(contracts, filters, tenantName, propertyTitle),
    [contracts, filters, tenants, properties]
  )

  const columns = useMemo<ColumnDef<Contract, any>[]>(
    () => [
      { accessorKey: 'code', header: t('contracts.columnCode'), cell: ({ getValue }) => <span className="font-medium text-heading">{getValue() as string}</span> },
      { accessorKey: 'propertyId', header: t('contracts.columnProperty'), cell: ({ getValue }) => propertyTitle(getValue() as number) },
      { accessorKey: 'tenantId', header: t('contracts.columnTenant'), cell: ({ getValue }) => tenantName(getValue() as number) },
      { accessorKey: 'rent', header: t('contracts.columnRent'), cell: ({ getValue }) => <span className="tabular-nums">{formatCurrency(getValue() as number, lang)}</span> },
      {
        id: 'period',
        header: t('contracts.columnPeriod'),
        enableSorting: false,
        cell: ({ row }) => <span className="text-xs text-muted">{formatDate(row.original.startDate, lang)} – {formatDate(row.original.endDate, lang)}</span>,
      },
      { accessorKey: 'status', header: t('contracts.columnStatus'), cell: ({ getValue }) => <ContractStatusPill status={getValue() as ContractStatus} /> },
    ],
    [t, lang, tenants, properties]
  )

  const availForNew = availableProperties(properties)
  const tenantsWithout = tenants.filter((tn) => tn.contractId === null)
  const prospects = tenantsWithout.length > 0 ? tenantsWithout : tenants
  const detailCharges = selected ? chargesForContract(charges, selected.id) : []

  return (
    <div>
      <PageHeader
        title={t('contracts.title')}
        subtitle={t('contracts.subtitle', { count: contracts.length })}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} /> {t('contracts.new')}
          </button>
        }
      />

      <div className="mb-4">
        <select className={selectClass} value={filters.status} onChange={(e) => setFilters({ status: e.target.value as ContractStatus | '' })}>
          <option value="">{t('common.all')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`contractStatus.${s}`)}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={rows} onRowClick={(c) => setSelected(c)} />

      {/* Detail drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={t('contracts.detailTitle')} width="max-w-lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-heading">{selected.code}</p>
                <p className="text-sm text-muted">{propertyTitle(selected.propertyId)}</p>
              </div>
              <ContractStatusPill status={selected.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-themed p-4 text-sm">
              <div><dt className="text-muted">{t('contracts.tenant')}</dt><dd className="font-medium text-body">{tenantName(selected.tenantId)}</dd></div>
              <div><dt className="text-muted">{t('contracts.owner')}</dt><dd className="font-medium text-body">{ownerName(selected.ownerId)}</dd></div>
              <div><dt className="text-muted">{t('contracts.rent')}</dt><dd className="font-medium text-body">{formatCurrency(selected.rent, lang)}</dd></div>
              <div><dt className="text-muted">{t('contracts.dueDay')}</dt><dd className="font-medium text-body">{selected.dueDay}</dd></div>
              <div className="col-span-2"><dt className="text-muted">{t('contracts.period')}</dt><dd className="font-medium text-body">{formatDate(selected.startDate, lang)} – {formatDate(selected.endDate, lang)}</dd></div>
              <div><dt className="text-muted">{t('contracts.index')}</dt><dd className="font-medium text-body">{t(`rentIndex.${selected.index}`)}</dd></div>
              <div><dt className="text-muted">{t('contracts.guarantee')}</dt><dd className="font-medium text-body">{t(`guarantee.${selected.guarantee}`)}</dd></div>
            </dl>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-heading">{t('contracts.charges')}</h4>
              {detailCharges.length === 0 ? (
                <p className="text-sm text-muted">{t('contracts.noCharges')}</p>
              ) : (
                <ul className="divide-y divide-themed rounded-xl border border-themed">
                  {detailCharges.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-body">{c.competency}</p>
                        <p className="text-xs text-muted">{formatDate(c.dueDate, lang)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums text-body">{formatCurrency(c.amount, lang)}</span>
                        <ChargeStatusPill status={c.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* New contract modal */}
      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('contracts.create')} size="lg">
        <Formik
          initialValues={{
            propertyId: availForNew[0]?.id ?? properties[0]?.id ?? 0,
            tenantId: prospects[0]?.id ?? tenants[0]?.id ?? 0,
            startDate: new Date().toISOString().slice(0, 10),
            endDate: new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10),
            rent: availForNew[0]?.rent ?? 0,
            dueDay: 5,
            index: 'IGPM' as RentIndex,
            guarantee: 'fiador' as Guarantee,
          }}
          validationSchema={Yup.object({
            propertyId: Yup.number().min(1).required(),
            tenantId: Yup.number().min(1).required(),
            startDate: Yup.string().required(),
            endDate: Yup.string().required(),
            rent: Yup.number().min(1).required(),
            dueDay: Yup.number().min(1).max(28).required(),
          })}
          onSubmit={(values) => {
            const draft: ContractDraft = {
              propertyId: Number(values.propertyId),
              tenantId: Number(values.tenantId),
              startDate: values.startDate,
              endDate: values.endDate,
              rent: Number(values.rent),
              dueDay: Number(values.dueDay),
              index: values.index,
              guarantee: values.guarantee,
            }
            createContract(draft)
            notify(t('contracts.created'))
            setModalOpen(false)
          }}
        >
          {({ setFieldValue }) => (
            <Form className="space-y-4">
              <SelectField
                name="propertyId"
                label={t('contracts.form.property')}
                onChange={(e) => {
                  const id = Number(e.target.value)
                  setFieldValue('propertyId', id)
                  const p = propertyById(id)
                  if (p) setFieldValue('rent', p.rent)
                }}
              >
                {(availForNew.length ? availForNew : properties).map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </SelectField>
              <SelectField name="tenantId" label={t('contracts.form.tenant')}>
                {prospects.map((tn) => <option key={tn.id} value={tn.id}>{tn.name}</option>)}
              </SelectField>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="startDate" type="date" label={t('contracts.form.startDate')} />
                <TextField name="endDate" type="date" label={t('contracts.form.endDate')} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="rent" type="number" label={t('contracts.form.rent')} />
                <TextField name="dueDay" type="number" label={t('contracts.form.dueDay')} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField name="index" label={t('contracts.form.index')}>
                  {INDEXES.map((i) => <option key={i} value={i}>{t(`rentIndex.${i}`)}</option>)}
                </SelectField>
                <SelectField name="guarantee" label={t('contracts.form.guarantee')}>
                  {GUARANTEES.map((g) => <option key={g} value={g}>{t(`guarantee.${g}`)}</option>)}
                </SelectField>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {t('contracts.create')}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </ModalBase>
    </div>
  )
}
