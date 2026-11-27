import IconBase from '@/components/ui/IconBase'

interface Props {
  icon: string
  value: string | number
}

export default function SpecPill({ icon, value }: Props) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <IconBase name={icon} size={16} className="text-gray-400" />
      <span className="text-body">{value}</span>
    </span>
  )
}
