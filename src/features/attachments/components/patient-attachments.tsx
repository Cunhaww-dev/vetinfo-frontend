import { Paperclip } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { isImage } from '@/lib/files'
import { useAttachmentTypes, usePatientAttachments } from '../hooks'
import { AttachmentGrid } from './attachment-grid'

interface PatientAttachmentsProps {
  patientId: string
}

// Os documentos do paciente (PDF), com filtro por tipo. As fotos ficam na
// aba "Fotos", numa galeria. O envio dos dois é no atendimento.
export const PatientAttachments = ({ patientId }: PatientAttachmentsProps) => {
  const attachments = usePatientAttachments(patientId).filter(
    ({ contentType }) => !isImage(contentType),
  )
  const types = useAttachmentTypes()
  // undefined = todos os tipos
  const [typeId, setTypeId] = useState<string>()

  if (attachments.length === 0)
    return (
      <div className="bg-card shadow-card text-muted-foreground flex flex-col items-center gap-2 rounded-2xl px-6 py-12 text-center text-sm">
        <div className="bg-warning-light text-warning-dark mb-2 flex size-12 items-center justify-center rounded-xl">
          <Paperclip className="size-6" />
        </div>
        <p className="text-foreground text-base font-bold">Nenhum documento</p>
        <p className="max-w-sm">
          Laudos e exames em PDF aparecem aqui. As fotos ficam na aba "Fotos".
          Para enviar, abra um atendimento e use "Enviar anexo".
        </p>
      </div>
    )

  // Só os tipos que este paciente tem
  const usedTypes = types.filter(({ id }) =>
    attachments.some((attachment) => attachment.typeId === id),
  )
  const shown = typeId
    ? attachments.filter((attachment) => attachment.typeId === typeId)
    : attachments

  return (
    <div className="flex flex-col gap-3">
      {usedTypes.length > 1 && (
        <div
          role="group"
          aria-label="Filtro por tipo"
          className="flex flex-wrap gap-2"
        >
          <Button
            size="sm"
            variant={typeId ? 'ghost' : 'secondary'}
            aria-pressed={!typeId}
            onClick={() => setTypeId(undefined)}
          >
            Todos ({attachments.length})
          </Button>
          {usedTypes.map((type) => (
            <Button
              key={type.id}
              size="sm"
              variant={typeId === type.id ? 'secondary' : 'ghost'}
              aria-pressed={typeId === type.id}
              onClick={() => setTypeId(type.id)}
            >
              {type.name}
            </Button>
          ))}
        </div>
      )}
      <AttachmentGrid attachments={shown} withVisitLink />
    </div>
  )
}
