import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups, type MaintenanceDraft } from '@/stores/rental'
import { useUiStore } from '@/stores/ui'
import { openMaintenanceCount } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { Maintenance, MaintenancePriority, MaintenanceType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import { MaintenanceStatusPill, PriorityPill } from '@/components/rn/MaintenanceStatusPill'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'

const TYPES: MaintenanceType[] = ['hidraulica', 'eletrica', 'pintura', 'estrutural', 'eletrodomestico', 'outro']
const PRIORITIES: MaintenancePriority[] = ['baixa', 'media', 'alta']

export default function MaintenancePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('maintenance.title'))

  const maintenance = useRentalStore((s) => s.maintenance)
  const properties = useRentalStore((s) => s.properties)
  const openTicket = useRentalStore((s) => s.openMaintenance)
  const setStatus = useRentalStore((s) => s.setMaintenanceStatus)
  const notify = useUiStore((s) => s.notifySuccess)
  const { propertyTitle } = useLookups()

  const [modalOpen, setModalOpen] = useState(false)
  const openCount = useMemo(() => openMaintenanceCount(maintenance), [maintenance])

  const columns = useMemo<ColumnDef<Maintenance, any>[]>(
    () => [
      { accessorKey: 'code', header: t('maintenance.columnCode'), cell: ({ getValue }) => <span className="font-medium text-heading">{getValue() as string}</span> },
      {
        accessorKey: 'title',
        header: t('maintenance.columnTitle'),
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-body">{row.original.title}</p>
            <p className="text-xs text-muted">{propertyTitle(row.original.propertyId)}</p>
          </div>
        ),
      },
      { accessorKey: 'type', header: t('maintenance.columnType'), cell: ({ getValue }) => t(`maintenanceType.${getValue()}`) },
      { accessorKey: 'priority', header: t('maintenance.columnPriority'), cell: ({ getValue }) => <PriorityPill priority={getValue() as MaintenancePriority} /> },
      { accessorKey: 'cost', header: t('maintenance.columnCost'), cell: ({ getValue }) => <span className="tabular-nums">{formatCurrency(getValue() as number, lang)}</span> },
      { accessorKey: 'status', header: t('maintenance.columnStatus'), cell: ({ getValue }) => <MaintenanceStatusPill status={getValue() as Maintenance['status']} /> },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => {
          const m = row.original
          return (
            <div className="flex items-center gap-2">
              {m.status === 'aberto' && (
                <button
                  type="button"
                  onClick={() => { setStatus(m.id, 'agendado', new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)); notify(t('maintenance.scheduled')) }}
                  className="flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 transition hover:bg-brand-100 dark:bg-brand-500/15"
                >
                  <IconBase name="calendar" size={14} /> {t('maintenance.schedule')}
                </button>
              )}
              {m.status !== 'concluido' && (
                <button
                  type="button"
                  onClick={() => { setStatus(m.id, 'concluido'); notify(t('maintenance.completed')) }}
                  className="flex items-center gap-1.5 rounded-lg bg-success-50 px-2.5 py-1.5 text-xs font-medium text-success-700 transition hover:bg-success-100 dark:bg-success-500/15 dark:text-success-500"
                >
                  <IconBase name="check" size={14} /> {t('maintenance.complete')}
                </button>
              )}
            </div>
          )
        },
      },
    ],
    [t, lang]
  )

  return (
    <div>
      <PageHeader
        title={t('maintenance.title')}
        subtitle={t('maintenance.subtitle', { count: openCount })}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="wrench" size={18} /> {t('maintenance.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={maintenance} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('maintenance.create')} size="lg">
        <Formik
          initialValues={{
            propertyId: properties[0]?.id ?? 0,
            type: 'hidraulica' as MaintenanceType,
            title: '',
            description: '',
            priority: 'media' as MaintenancePriority,
            cost: 0,
          }}
          validationSchema={Yup.object({
            propertyId: Yup.number().min(1).required(),
            title: Yup.string().required(),
            cost: Yup.number().min(0).required(),
          })}
          onSubmit={(values) => {
            const draft: MaintenanceDraft = {
              propertyId: Number(values.propertyId),
              contractId: null,
              type: values.type,
              title: values.title,
              description: values.description,
              priority: values.priority,
              cost: Number(values.cost),
            }
            openTicket(draft)
            notify(t('maintenance.opened'))
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <SelectField name="propertyId" label={t('maintenance.form.property')}>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </SelectField>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="type" label={t('maintenance.form.type')}>
                {TYPES.map((tp) => <option key={tp} value={tp}>{t(`maintenanceType.${tp}`)}</option>)}
              </SelectField>
              <SelectField name="priority" label={t('maintenance.form.priority')}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{t(`priority.${p}`)}</option>)}
              </SelectField>
            </div>
            <TextField name="title" label={t('maintenance.form.title')} />
            <TextAreaField name="description" label={t('maintenance.form.description')} rows={3} />
            <TextField name="cost" type="number" label={t('maintenance.form.cost')} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('maintenance.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </div>
  )
}
