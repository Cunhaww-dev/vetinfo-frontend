import { Paperclip, Upload } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useVisitAttachments } from '../hooks'
import { AttachmentGrid } from './attachment-grid'
import { UploadAttachmentDialog } from './upload-attachment-dialog'

interface VisitAttachmentsProps {
  visitId: string
  // Atendimento de outro vet: só lê, sem enviar nem apagar
  readOnly?: boolean
}

export const VisitAttachments = ({
  visitId,
  readOnly = false,
}: VisitAttachmentsProps) => {
  const attachments = useVisitAttachments(visitId)
  const [open, setOpen] = useState(false)

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold">
          Anexos
          {attachments.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {attachments.length}
            </span>
          )}
        </h2>
        {!readOnly && (
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <Upload />
            Enviar anexo
          </Button>
        )}
      </div>

      {attachments.length === 0 ? (
        <div className="bg-card shadow-card text-muted-foreground flex items-center gap-3 rounded-2xl px-5 py-5 text-sm md:px-6">
          <Paperclip className="size-4 shrink-0" />
          {readOnly
            ? 'Nenhum anexo neste atendimento.'
            : 'Nenhum anexo. Envie exames, laudos e imagens deste atendimento.'}
        </div>
      ) : (
        <AttachmentGrid attachments={attachments} />
      )}

      <UploadAttachmentDialog
        visitId={visitId}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  )
}
