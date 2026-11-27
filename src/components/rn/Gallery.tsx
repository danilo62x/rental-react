import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'

interface Props {
  slug: string
  count: number
  alt: string
}

export default function Gallery({ slug, count, alt }: Props) {
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const indices = Array.from({ length: count }, (_, i) => i + 1)

  const go = (dir: number) => setActive((a) => (a + dir + count) % count)

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [lightbox, count])

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4 sm:grid-rows-2">
        <button
          type="button"
          onClick={() => { setActive(0); setLightbox(true) }}
          className="relative col-span-2 row-span-2 aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 sm:aspect-auto"
        >
          <img src={photoUrl(slug, 1, 800, 600)} alt={alt} className="h-full w-full object-cover transition hover:scale-105" />
        </button>
        {indices.slice(1, 5).map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => { setActive(i - 1); setLightbox(true) }}
            className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:block"
          >
            <img src={photoUrl(slug, i, 400, 300)} alt={`${alt} ${i}`} className="h-full w-full object-cover transition hover:scale-105" />
            {i === 4 && count > 5 && (
              <span className="absolute inset-0 flex items-center justify-center bg-gray-900/55 text-sm font-semibold text-white">
                +{count - 4}
              </span>
            )}
          </button>
        ))}
      </div>

      {lightbox &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-gray-950/90 p-4" onClick={() => setLightbox(false)}>
            <button
              type="button"
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              onClick={() => setLightbox(false)}
              aria-label="Fechar"
            >
              <IconBase name="x" size={22} />
            </button>
            <button
              type="button"
              className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              onClick={(e) => { e.stopPropagation(); go(-1) }}
              aria-label="Anterior"
            >
              <IconBase name="chevron-left" size={24} />
            </button>
            <img
              src={photoUrl(slug, active + 1, 1200, 800)}
              alt={`${alt} ${active + 1}`}
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              type="button"
              className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              onClick={(e) => { e.stopPropagation(); go(1) }}
              aria-label="Próximo"
            >
              <IconBase name="chevron-right" size={24} />
            </button>
            <span className="absolute bottom-5 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
              {active + 1} / {count}
            </span>
          </div>,
          document.body
        )}
    </div>
  )
}
