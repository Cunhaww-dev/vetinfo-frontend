import { useIsMine } from '@/features/auth/hooks'
import { Hint } from '@/components/hint'
import { Link } from '@tanstack/react-router'
import { FileText, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { fileUrl } from '@/lib/api-client'
import { formatSize, isImage } from '@/lib/files'
import { formatDate } from '@/lib/format'
import type { Attachment } from '@/types/models'
import { useAttachmentTypes, useDeleteAttachment } from '../hooks'
import { Lightbox } from './lightbox'

interface AttachmentGridProps {
  attachments: Attachment[]
  // Na ficha do paciente, cada anexo leva ao atendimento dele
  withVisitLink?: boolean
}

// Imagem aparece em miniatura e abre a galeria (Lightbox), sem aba nova.
// PDF aparece com o ícone e abre numa aba nova (o back manda inline).
export const AttachmentGrid = ({
  attachments,
  withVisitLink,
}: AttachmentGridProps) => {
  const types = useAttachmentTypes()
  const deleteAttachment = useDeleteAttachment()
  // Só quem enviou apaga o arquivo
  const isMine = useIsMine()
  const [deleting, setDeleting] = useState<Attachment>()
  const images = attachments.filter(({ contentType }) => isImage(contentType))
  const [open, setOpen] = useState<number | null>(null)
  const typeName = (typeId: string) =>
    types.find(({ id }) => id === typeId)?.name ?? 'Anexo'

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {attachments.map((attachment) => (
          <li
            key={attachment.id}
            className="group/attachment bg-card shadow-card hover:shadow-hover relative flex flex-col overflow-hidden rounded-2xl transition-shadow"
          >
            {/* Aparece no hover (e sempre no toque, onde não tem hover) */}
            {isMine(attachment.userId) && (
              <Hint label="Apagar arquivo">
                <Button
                  variant="secondary"
                  size="icon-sm"
                  aria-label={`Apagar ${attachment.fileName}`}
                  className="bg-card/90 text-muted-foreground hover:text-destructive absolute top-2 right-2 z-10 backdrop-blur focus-visible:opacity-100 md:opacity-0 md:group-hover/attachment:opacity-100"
                  onClick={() => setDeleting(attachment)}
                >
                  <Trash2 />
                </Button>
              </Hint>
            )}
            {isImage(attachment.contentType) ? (
              <button
                type="button"
                onClick={() => setOpen(images.indexOf(attachment))}
                className="group/image focus-visible:ring-ring/50 bg-muted flex aspect-[4/3] items-center justify-center overflow-hidden outline-none focus-visible:ring-3 focus-visible:ring-inset"
                aria-label={`Abrir ${attachment.fileName}`}
              >
                <img
                  src={fileUrl(attachment.fileUrl)}
                  alt={attachment.description ?? attachment.fileName}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 group-hover/image:scale-105"
                />
              </button>
            ) : (
              <a
                href={fileUrl(attachment.fileUrl)}
                target="_blank"
                rel="noreferrer"
                className="focus-visible:ring-ring/50 bg-muted flex aspect-[4/3] items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-inset"
                aria-label={`Abrir ${attachment.fileName}`}
              >
                <div className="text-error flex flex-col items-center gap-2">
                  <FileText className="size-10" strokeWidth={1.5} />
                  <span className="text-xs font-bold">PDF</span>
                </div>
              </a>
            )}
            <div className="flex flex-1 flex-col gap-1 p-4">
              <span className="bg-warning-light text-warning-dark w-fit rounded-md px-2 py-0.5 text-xs font-semibold">
                {typeName(attachment.typeId)}
              </span>
              <p className="truncate font-semibold" title={attachment.fileName}>
                {attachment.description ?? attachment.fileName}
              </p>
              <p className="text-muted-foreground text-xs">
                {formatDate(attachment.createdAt)} ·{' '}
                {formatSize(attachment.sizeBytes)}
                {withVisitLink && (
                  <>
                    {' · '}
                    <Link
                      to="/visits/$visitId"
                      params={{ visitId: attachment.visitId }}
                      className="text-brand-600 hover:underline"
                    >
                      Ver atendimento
                    </Link>
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Lightbox
        images={images}
        index={open}
        onIndexChange={setOpen}
        typeName={typeName}
      />
      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (open) return
          setDeleting(undefined)
          deleteAttachment.reset()
        }}
        title="Apagar o anexo?"
        description="O anexo some do atendimento, da ficha e do compartilhamento. O arquivo fica guardado."
        isPending={deleteAttachment.isPending}
        error={deleteAttachment.error}
        onConfirm={() =>
          deleting &&
          deleteAttachment.mutate(deleting.id, {
            onSuccess: () => {
              toast.success('Anexo apagado')
              setDeleting(undefined)
            },
          })
        }
      />
    </>
  )
}
