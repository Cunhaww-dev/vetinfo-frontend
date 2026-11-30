import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useRef } from 'react'
import { fileUrl } from '@/lib/api-client'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Attachment } from '@/types/models'

interface LightboxProps {
  images: Attachment[]
  // null = fechado
  index: number | null
  onIndexChange: (index: number | null) => void
  typeName: (typeId: string) => string
}

const navButton =
  'flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-[background-color,scale] hover:bg-white/20 active:scale-95 disabled:pointer-events-none disabled:opacity-0'

// A galeria em tela cheia: passa as fotos sem abrir abas novas.
// Setas do teclado, botões, toque arrastando para o lado e as miniaturas embaixo.
export const Lightbox = ({
  images,
  index,
  onIndexChange,
  typeName,
}: LightboxProps) => {
  const touchX = useRef<number | null>(null)
  const image = index === null ? undefined : images[index]
  const go = (step: number) => {
    if (index === null) return
    const next = index + step
    if (next >= 0 && next < images.length) onIndexChange(next)
  }

  return (
    <DialogPrimitive.Root
      open={index !== null}
      onOpenChange={(open) => !open && onIndexChange(null)}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-50 bg-black/90 duration-200" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') go(1)
            if (event.key === 'ArrowLeft') go(-1)
          }}
          onTouchStart={(event) => {
            touchX.current = event.touches[0]?.clientX ?? null
          }}
          onTouchEnd={(event) => {
            const start = touchX.current
            const end = event.changedTouches[0]?.clientX
            if (start == null || end == null) return
            // Arrastar 50px ou mais troca a foto
            if (end - start > 50) go(-1)
            if (start - end > 50) go(1)
          }}
          className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-50 flex flex-col text-white outline-none"
        >
          {image && (
            <>
              <div className="flex items-center gap-3 px-4 py-3 md:px-6">
                <div className="min-w-0 flex-1">
                  <DialogPrimitive.Title className="truncate text-sm font-semibold">
                    {image.description ?? image.fileName}
                  </DialogPrimitive.Title>
                  <p className="text-xs text-white/60">
                    {typeName(image.typeId)} · {formatDate(image.createdAt)}
                    {' · '}
                    <Link
                      to="/visits/$visitId"
                      params={{ visitId: image.visitId }}
                      onClick={() => onIndexChange(null)}
                      className="text-white/85 underline-offset-2 hover:underline"
                    >
                      Ver atendimento
                    </Link>
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-white/60 tabular-nums">
                  {(index ?? 0) + 1} / {images.length}
                </span>
                <a
                  href={fileUrl(image.fileUrl)}
                  download={image.fileName}
                  aria-label="Baixar a foto"
                  className={cn(navButton, 'size-10')}
                >
                  <Download className="size-4.5" />
                </a>
                <DialogPrimitive.Close
                  aria-label="Fechar"
                  className={cn(navButton, 'size-10')}
                >
                  <X className="size-5" />
                </DialogPrimitive.Close>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
                {/* key: a foto nova entra com um fade curto */}
                <img
                  key={image.id}
                  src={fileUrl(image.fileUrl)}
                  alt={image.description ?? image.fileName}
                  className="animate-in fade-in-0 zoom-in-[0.98] max-h-full max-w-full rounded-lg object-contain duration-200"
                />
                <button
                  type="button"
                  aria-label="Foto anterior"
                  disabled={index === 0}
                  onClick={() => go(-1)}
                  className={cn(navButton, 'absolute left-3 hidden md:flex')}
                >
                  <ChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima foto"
                  disabled={index === images.length - 1}
                  onClick={() => go(1)}
                  className={cn(navButton, 'absolute right-3 hidden md:flex')}
                >
                  <ChevronRight className="size-6" />
                </button>
              </div>

              {/* As miniaturas: a atual fica clara e com borda */}
              {images.length > 1 && (
                <ul className="flex [scrollbar-width:none] justify-center gap-2 overflow-x-auto px-4 py-4">
                  {images.map((thumb, thumbIndex) => (
                    <li key={thumb.id} className="shrink-0">
                      <button
                        type="button"
                        aria-label={`Foto ${thumbIndex + 1}`}
                        aria-current={thumbIndex === index}
                        onClick={() => onIndexChange(thumbIndex)}
                        className={cn(
                          'block size-14 overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow,scale] active:scale-95',
                          thumbIndex === index
                            ? 'opacity-100 ring-white'
                            : 'opacity-45 ring-transparent hover:opacity-80',
                        )}
                      >
                        <img
                          src={fileUrl(thumb.fileUrl)}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
