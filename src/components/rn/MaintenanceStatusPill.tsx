import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { MaintenancePriority, MaintenanceStatus } from '@/data/types'

const STATUS: Record<MaintenanceStatus, { color: 'warning' | 'brand' | 'success'; icon: string }> = {
  aberto: { color: 'warning', icon: 'clock' },
  agendado: { color: 'brand', icon: 'calendar' },
  concluido: { color: 'success', icon: 'check' },
}

const PRIORITY: Record<MaintenancePriority, 'gray' | 'warning' | 'error'> = {
  baixa: 'gray',
  media: 'warning',
  alta: 'error',
}

export function MaintenanceStatusPill({ status }: { status: MaintenanceStatus }) {
  const { t } = useTranslation()
  const cfg = STATUS[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`maintenanceStatus.${status}`)}
    </Badge>
  )
}

export function PriorityPill({ priority }: { priority: MaintenancePriority }) {
  const { t } = useTranslation()
  return (
    <Badge color={PRIORITY[priority]} dot>
      {t(`priority.${priority}`)}
    </Badge>
  )
}
