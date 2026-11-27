import { useTranslation } from 'react-i18next'

interface Props {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

/** Standalone pagination control for server-style / manual paging. */
export default function Pagination({ page, pageCount, total, pageSize, onChange }: Props) {
  const { t } = useTranslation()
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>{t('common.showing', { from, to, total })}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {t('common.previous')}
        </button>
        <span className="px-2 font-medium text-body">{page} / {pageCount}</span>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= pageCount}
          className="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {t('common.next')}
        </button>
      </div>
    </div>
  )
}
