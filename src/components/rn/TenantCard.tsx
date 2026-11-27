import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { formatDate } from '@/lib/format'
import type { Tenant } from '@/data/types'

interface Props {
  tenant: Tenant
  contractCode?: string
}

export default function TenantCard({ tenant, contractCode }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <div className="surface-card rounded-2xl border p-5">
      <div className="flex items-center gap-3">
        <Avatar name={tenant.name} size="lg" status={tenant.contractId ? 'online' : 'offline'} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-heading">{tenant.name}</h3>
          <p className="text-xs text-muted">{tenant.document}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted">
          <IconBase name="mail" size={15} /> <span className="truncate text-body">{tenant.email}</span>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <IconBase name="phone" size={15} /> <span className="text-body">{tenant.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <IconBase name="file-signature" size={15} />
          <span className="text-body">{contractCode ?? t('tenants.noContract')}</span>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <IconBase name="calendar" size={15} />
          <span className="text-body">{t('tenants.columnSince')}: {formatDate(tenant.since, i18n.language)}</span>
        </div>
      </dl>
    </div>
  )
}
