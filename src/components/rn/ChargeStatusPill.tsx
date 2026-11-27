import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { ChargeStatus } from '@/data/types'

const MAP: Record<ChargeStatus, { color: 'success' | 'warning' | 'error'; icon: string }> = {
  paga: { color: 'success', icon: 'check' },
  pendente: { color: 'warning', icon: 'clock' },
  atrasada: { color: 'error', icon: 'alert-triangle' },
}

export default function ChargeStatusPill({ status }: { status: ChargeStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`chargeStatus.${status}`)}
    </Badge>
  )
}
