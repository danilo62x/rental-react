import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import IconBase from './IconBase'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  side?: 'right' | 'left'
  width?: string
  children?: ReactNode
  footer?: ReactNode
}

/** Slide-in panel anchored to a screen edge. */
export default function Drawer({ open, onClose, title, side = 'right', width = 'max-w-md', children, footer }: Props) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] flex" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`absolute inset-0 bg-gray-900/50 ${side === 'right' ? 'order-1' : 'order-2'}`} onClick={onClose} />
      <div
        className={`surface-card relative flex h-full w-full flex-col border shadow-theme-xl ${width} ${
          side === 'right' ? 'order-2 ml-auto' : 'order-1 mr-auto'
        }`}
      >
        <header className="flex items-center justify-between border-b border-themed px-5 py-4">
          {title && <h3 className="text-base font-semibold text-heading">{title}</h3>}
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <IconBase name="x" size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-themed px-5 py-3">{footer}</footer>}
      </div>
    </div>,
    document.body
  )
}
