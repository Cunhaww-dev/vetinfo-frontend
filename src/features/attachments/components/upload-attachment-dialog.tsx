import { Hint } from '@/components/hint'
import { FileUp, Loader2, Paperclip, X } from 'lucide-react'
import { useId, useState, type DragEvent } from 'react'
import { toast } from 'sonner'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ACCEPTED_TYPES, checkFile, formatSize, MAX_SIZE_MB } from '@/lib/files'
import { cn } from '@/lib/utils'
import { useAttachmentTypes, useUploadAttachment } from '../hooks'

interface UploadAttachmentDialogProps {
  visitId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const UploadAttachmentDialog = ({
  visitId,
  open,
  onOpenChange,
}: UploadAttachmentDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      {open && (
        <UploadForm visitId={visitId} onDone={() => onOpenChange(false)} />
      )}
    </DialogContent>
  </Dialog>
)

const UploadForm = ({
  visitId,
  onDone,
}: {
  visitId: string
  onDone: () => void
}) => {
  const types = useAttachmentTypes()
  const upload = useUploadAttachment(visitId)
  const inputId = useId()
  const [file, setFile] = useState<File>()
  const [typeId, setTypeId] = useState('')
  const [description, setDescription] = useState('')
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<{ file?: string; type?: string }>({})

  const choose = (chosen?: File) => {
    if (!chosen) return
    setFile(chosen)
    setErrors((current) => ({
      ...current,
      file: checkFile(chosen) ?? undefined,
    }))
  }

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    choose(event.dataTransfer.files[0])
  }

  const submit = () => {
    const next = {
      file: file ? (checkFile(file) ?? undefined) : 'Escolha um arquivo.',
      type: typeId ? undefined : 'Escolha o tipo.',
    }
    setErrors(next)
    if (!file || next.file || next.type) return
    upload.mutate(
      { file, typeId, description },
      {
        onSuccess: () => {
          toast.success('Anexo enviado')
          onDone()
        },
      },
    )
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogHeader>
        <div className="bg-warning-light text-warning-dark mb-1 flex size-11 items-center justify-center rounded-xl">
          <Paperclip className="size-5" />
        </div>
        <DialogTitle className="text-lg font-bold">Enviar anexo</DialogTitle>
        <DialogDescription>
          Exame, laudo, radiografia ou foto. PDF ou imagem, até {MAX_SIZE_MB}{' '}
          MB.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-1.5">
        {file ? (
          <div
            className={cn(
              'bg-muted flex items-center gap-3 rounded-xl px-4 py-3',
              errors.file && 'ring-error ring-1',
            )}
          >
            <Paperclip className="text-muted-foreground size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{file.name}</p>
              <p className="text-muted-foreground text-xs">
                {formatSize(file.size)}
              </p>
            </div>
            <Hint label="Trocar arquivo">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Trocar o arquivo"
                onClick={() => {
                  setFile(undefined)
                  setErrors((current) => ({ ...current, file: undefined }))
                }}
              >
                <X />
              </Button>
            </Hint>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={drop}
            className={cn(
              'border-grey-300 hover:border-brand-500 hover:bg-brand-100/40 has-focus-visible:ring-ring/50 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors has-focus-visible:ring-3',
              dragging && 'border-brand-500 bg-brand-100/40',
              errors.file && 'border-error',
            )}
          >
            <FileUp className="text-brand-600 size-8" />
            <span className="text-sm font-semibold">
              Arraste o arquivo ou clique para escolher
            </span>
            <span className="text-muted-foreground text-xs">
              PDF, JPEG, PNG ou WEBP
            </span>
          </label>
        )}
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="sr-only"
          onChange={(event) => {
            choose(event.target.files?.[0])
            // Limpa para a mesma escolha disparar o onChange de novo
            event.target.value = ''
          }}
        />
        {errors.file && (
          <p className="text-error text-xs" role="alert">
            {errors.file}
          </p>
        )}
      </div>

      <FormField
        label="Tipo"
        htmlFor="attachment-type"
        required
        error={errors.type}
      >
        <Select
          value={typeId}
          onValueChange={(value) => {
            setTypeId(value)
            setErrors((current) => ({ ...current, type: undefined }))
          }}
        >
          <SelectTrigger
            id="attachment-type"
            className="h-11 w-full"
            aria-invalid={!!errors.type}
          >
            <SelectValue placeholder="Escolha o tipo" />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="Descrição" htmlFor="attachment-description">
        <Input
          id="attachment-description"
          placeholder="Hemograma completo"
          autoComplete="off"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </FormField>

      {upload.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {upload.error.message}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={upload.isPending}>
          {upload.isPending && <Loader2 className="animate-spin" />}
          Enviar
        </Button>
      </DialogFooter>
    </form>
  )
}
