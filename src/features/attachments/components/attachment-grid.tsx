import { Link } from '@tanstack/react-router'
import { FileText } from 'lucide-react'
import { fileUrl } from '@/lib/api-client'
import { formatSize, isImage } from '@/lib/files'
import { formatDate } from '@/lib/format'
import type { Attachment } from '@/types/models'
import { useAttachmentTypes } from '../hooks'

interface AttachmentGridProps {
  attachments: Attachment[]
  // Na ficha do paciente, cada anexo leva ao atendimento dele
  withVisitLink?: boolean
}

// Imagem aparece em miniatura. PDF aparece com o ícone.
// O clique abre o arquivo numa aba nova (o back manda inline).
export const AttachmentGrid = ({
  attachments,
  withVisitLink,
}: AttachmentGridProps) => {
  const types = useAttachmentTypes()
  const typeName = (typeId: string) =>
    types.find(({ id }) => id === typeId)?.name ?? 'Anexo'

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {attachments.map((attachment) => (
        <li
          key={attachment.id}
          className="bg-card shadow-card hover:shadow-hover flex flex-col overflow-hidden rounded-2xl transition-shadow"
        >
          <a
            href={fileUrl(attachment.fileUrl)}
            target="_blank"
            rel="noreferrer"
            className="focus-visible:ring-ring/50 bg-muted flex aspect-[4/3] items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-inset"
            aria-label={`Abrir ${attachment.fileName}`}
          >
            {isImage(attachment.contentType) ? (
              <img
                src={fileUrl(attachment.fileUrl)}
                alt={attachment.description ?? attachment.fileName}
                loading="lazy"
                className="size-full object-cover"
              />
            ) : (
              <div className="text-error flex flex-col items-center gap-2">
                <FileText className="size-10" strokeWidth={1.5} />
                <span className="text-xs font-bold">PDF</span>
              </div>
            )}
          </a>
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
  )
}
