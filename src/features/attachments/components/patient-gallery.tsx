import { Images } from 'lucide-react'
import { useState } from 'react'
import { fileUrl } from '@/lib/api-client'
import { isImage } from '@/lib/files'
import { formatDate } from '@/lib/format'
import { useAttachmentTypes, usePatientAttachments } from '../hooks'
import { Lightbox } from './lightbox'

// "novembro de 2026": o título de cada mês da galeria
const monthLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

// A aba "Fotos": as imagens dos atendimentos do paciente, por mês.
// O clique abre a galeria em tela cheia (Lightbox), sem aba nova.
export const PatientGallery = ({ patientId }: { patientId: string }) => {
  const images = usePatientAttachments(patientId).filter((attachment) =>
    isImage(attachment.contentType),
  )
  const types = useAttachmentTypes()
  const [open, setOpen] = useState<number | null>(null)
  const typeName = (typeId: string) =>
    types.find(({ id }) => id === typeId)?.name ?? 'Foto'

  if (images.length === 0)
    return (
      <div className="bg-card shadow-card animate-rise text-muted-foreground flex flex-col items-center gap-2 rounded-2xl px-6 py-12 text-center text-sm">
        <div className="bg-brand-50 text-brand-600 mb-2 flex size-12 items-center justify-center rounded-xl">
          <Images className="size-6" />
        </div>
        <p className="text-foreground text-base font-bold">Nenhuma foto</p>
        <p className="max-w-sm">
          As fotos enviadas nos atendimentos aparecem aqui, numa galeria.
        </p>
      </div>
    )

  const months = [
    ...new Set(images.map((image) => monthLabel(image.createdAt))),
  ]

  return (
    <div className="bg-card shadow-card flex flex-col gap-5 rounded-2xl p-4 md:p-6">
      <p className="text-muted-foreground text-[13px]">
        {images.length} {images.length === 1 ? 'foto' : 'fotos'}
      </p>
      {months.map((month) => (
        <section key={month}>
          <h3 className="text-muted-foreground mb-2.5 text-xs font-bold first-letter:uppercase">
            {month}
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4">
            {images.map((image, index) =>
              monthLabel(image.createdAt) !== month ? null : (
                <li
                  key={image.id}
                  className="animate-rise"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(index)}
                    aria-label={`Abrir ${image.description ?? image.fileName}`}
                    className="group focus-visible:ring-ring/50 bg-muted relative block aspect-square w-full overflow-hidden rounded-xl outline-none focus-visible:ring-3 active:scale-[0.98]"
                  >
                    <img
                      src={fileUrl(image.fileUrl)}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {/* A legenda sobe ao passar o mouse */}
                    <span className="absolute inset-x-0 bottom-0 translate-y-1 bg-linear-to-t from-black/70 to-transparent p-2.5 pt-8 text-left text-xs text-white opacity-0 transition-[opacity,translate] group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="block truncate font-semibold">
                        {image.description ?? typeName(image.typeId)}
                      </span>
                      {formatDate(image.createdAt)}
                    </span>
                  </button>
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
      <Lightbox
        images={images}
        index={open}
        onIndexChange={setOpen}
        typeName={typeName}
      />
    </div>
  )
}
