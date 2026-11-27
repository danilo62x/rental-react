import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { ContractStatus } from '@/data/types'

const MAP: Record<ContractStatus, { color: 'success' | 'gray' | 'error'; icon: string }> = {
  ativo: { color: 'success', icon: 'check' },
  encerrado: { color: 'gray', icon: 'clock' },
  atraso: { color: 'error', icon: 'alert-triangle' },
}

export default function ContractStatusPill({ status }: { status: ContractStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`contractStatus.${status}`)}
    </Badge>
  )
}
