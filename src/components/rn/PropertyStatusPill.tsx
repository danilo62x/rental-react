import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { PropertyStatus } from '@/data/types'

const MAP: Record<PropertyStatus, { color: 'success' | 'brand' | 'warning' | 'gray'; icon: string }> = {
  disponivel: { color: 'success', icon: 'check' },
  alugado: { color: 'brand', icon: 'key' },
  manutencao: { color: 'warning', icon: 'wrench' },
  reservado: { color: 'gray', icon: 'clock' },
}

export default function PropertyStatusPill({ status }: { status: PropertyStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`propertyStatus.${status}`)}
    </Badge>
  )
}
