import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRentalStore, useLookups, type PropertyDraft } from '@/stores/rental'
import { useUiStore } from '@/stores/ui'
import { filterProperties } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { Property, PropertyStatus, PropertyType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import PropertyStatusPill from '@/components/rn/PropertyStatusPill'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const TYPES: PropertyType[] = ['apartamento', 'casa', 'comercial']
const STATUSES: PropertyStatus[] = ['disponivel', 'alugado', 'manutencao', 'reservado']
const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

export default function PropertiesPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('properties.title'))

  const properties = useRentalStore((s) => s.properties)
  const owners = useRentalStore((s) => s.owners)
  const addProperty = useRentalStore((s) => s.addProperty)
  const updateProperty = useRentalStore((s) => s.updateProperty)
  const setPropertyStatus = useRentalStore((s) => s.setPropertyStatus)
  const notify = useUiStore((s) => s.notifySuccess)
  const { ownerName } = useLookups()

  const [typeFilter, setTypeFilter] = useState<PropertyType | ''>('')
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | ''>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Property | null>(null)

  const rows = useMemo(
    () =>
      filterProperties(properties, {
        query: '',
        type: typeFilter,
        status: statusFilter,
        neighborhood: '',
        minRent: null,
        maxRent: null,
        bedrooms: null,
      }),
    [properties, typeFilter, statusFilter]
  )

  const columns = useMemo<ColumnDef<Property, any>[]>(
    () => [
      {
        accessorKey: 'title',
        header: t('properties.columnProperty'),
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-heading">{row.original.title}</p>
            <p className="text-xs text-muted">{row.original.neighborhood}, {row.original.city}</p>
          </div>
        ),
      },
      { accessorKey: 'type', header: t('properties.columnType'), cell: ({ getValue }) => t(`types.${getValue()}`) },
      { accessorKey: 'rent', header: t('properties.columnRent'), cell: ({ getValue }) => <span className="tabular-nums">{formatCurrency(getValue() as number, lang)}</span> },
      { accessorKey: 'ownerId', header: t('properties.columnOwner'), cell: ({ getValue }) => ownerName(getValue() as number) },
      { accessorKey: 'status', header: t('properties.columnStatus'), cell: ({ getValue }) => <PropertyStatusPill status={getValue() as PropertyStatus} /> },
      {
        id: 'actions',
        header: t('properties.columnActions'),
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <select
              value={row.original.status}
              onChange={(e) => { setPropertyStatus(row.original.id, e.target.value as PropertyStatus); notify(t('properties.statusChanged')) }}
              className="focus-ring h-8 rounded-lg border border-themed bg-transparent px-2 text-xs text-body"
              onClick={(e) => e.stopPropagation()}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{t(`propertyStatus.${s}`)}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => { setEditing(row.original); setModalOpen(true) }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted hover:text-brand-600"
            >
              <IconBase name="edit" size={15} />
            </button>
          </div>
        ),
      },
    ],
    [t, lang]
  )

  const initial: PropertyDraft = editing
    ? {
        title: editing.title, type: editing.type, status: editing.status, rent: editing.rent, condo: editing.condo,
        iptu: editing.iptu, bedrooms: editing.bedrooms, bathrooms: editing.bathrooms, parking: editing.parking,
        area: editing.area, address: editing.address, neighborhood: editing.neighborhood, city: editing.city, ownerId: editing.ownerId,
      }
    : {
        title: '', type: 'apartamento', status: 'disponivel', rent: 0, condo: 0, iptu: 0, bedrooms: 1, bathrooms: 1,
        parking: 0, area: 50, address: '', neighborhood: '', city: 'São Paulo', ownerId: owners[0]?.id ?? 1,
      }

  const schema = Yup.object({
    title: Yup.string().required(),
    rent: Yup.number().min(0).required(),
    area: Yup.number().min(1).required(),
    neighborhood: Yup.string().required(),
  })

  return (
    <div>
      <PageHeader
        title={t('properties.title')}
        subtitle={t('properties.subtitle', { count: properties.length })}
        action={
          <button
            type="button"
            onClick={() => { setEditing(null); setModalOpen(true) }}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} /> {t('properties.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className={selectClass} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as PropertyType | '')}>
          <option value="">{t('properties.filterType')}</option>
          {TYPES.map((tp) => <option key={tp} value={tp}>{t(`types.${tp}`)}</option>)}
        </select>
        <select className={selectClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as PropertyStatus | '')}>
          <option value="">{t('properties.filterStatus')}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`propertyStatus.${s}`)}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={rows} />

      <ModalBase
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('properties.edit') : t('properties.create')}
        size="lg"
      >
        <Formik
          initialValues={initial}
          validationSchema={schema}
          enableReinitialize
          onSubmit={(values) => {
            const draft: PropertyDraft = { ...values, rent: Number(values.rent), condo: Number(values.condo), iptu: Number(values.iptu), bedrooms: Number(values.bedrooms), bathrooms: Number(values.bathrooms), parking: Number(values.parking), area: Number(values.area), ownerId: Number(values.ownerId) }
            if (editing) updateProperty(editing.id, draft)
            else addProperty(draft)
            notify(t('properties.saved'))
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="title" label={t('properties.form.title')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="type" label={t('properties.form.type')}>
                {TYPES.map((tp) => <option key={tp} value={tp}>{t(`types.${tp}`)}</option>)}
              </SelectField>
              <SelectField name="status" label={t('properties.form.status')}>
                {STATUSES.map((s) => <option key={s} value={s}>{t(`propertyStatus.${s}`)}</option>)}
              </SelectField>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField name="rent" type="number" label={t('properties.form.rent')} />
              <TextField name="condo" type="number" label={t('properties.form.condo')} />
              <TextField name="iptu" type="number" label={t('properties.form.iptu')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <TextField name="bedrooms" type="number" label={t('properties.form.bedrooms')} />
              <TextField name="bathrooms" type="number" label={t('properties.form.bathrooms')} />
              <TextField name="parking" type="number" label={t('properties.form.parking')} />
              <TextField name="area" type="number" label={t('properties.form.area')} />
            </div>
            <TextField name="address" label={t('properties.form.address')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="neighborhood" label={t('properties.form.neighborhood')} />
              <TextField name="city" label={t('properties.form.city')} />
            </div>
            <SelectField name="ownerId" label={t('properties.form.owner')}>
              {owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </SelectField>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </div>
  )
}
