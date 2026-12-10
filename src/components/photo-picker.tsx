import { Camera, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { checkFile } from '@/lib/files'
import { PHOTO_MAX_MB, PHOTO_TYPES } from '@/lib/photo'

interface PhotoPickerProps {
  file: File | null
  onChange: (file: File | null) => void
}

// A foto no cadastro, como no Minimals: o círculo tracejado com a câmera.
// O paciente ainda não existe, então a foto só sobe depois do cadastro.
export const PhotoPicker = ({ file, onChange }: PhotoPickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  // A prévia usa um endereço temporário do navegador. Ele é apagado ao trocar a foto.
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  )
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  const pick = (chosen?: File) => {
    if (!chosen) return
    const error = checkFile(chosen, PHOTO_MAX_MB, PHOTO_TYPES)
    if (error) return toast.error(error)
    onChange(chosen)
  }

  return (
    <div className="flex flex-col items-center text-center">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label={file ? 'Trocar a foto' : 'Escolher uma foto'}
        className="group focus-visible:ring-ring/50 relative rounded-full border border-dashed p-2 outline-none focus-visible:ring-3"
      >
        {preview ? (
          <img
            src={preview}
            alt=""
            className="size-32 rounded-full object-cover"
          />
        ) : (
          <span className="bg-muted text-muted-foreground group-hover:text-foreground flex size-32 flex-col items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors">
            <Camera className="size-6" />
            Escolher foto
          </span>
        )}
        {preview && (
          <span className="bg-foreground/55 absolute inset-2 flex flex-col items-center justify-center gap-1 rounded-full text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Camera className="size-6" />
            Trocar foto
          </span>
        )}
      </button>
      <p className="text-muted-foreground mt-4 text-xs">
        Opcional. JPEG, PNG ou WEBP, até {PHOTO_MAX_MB} MB
      </p>
      {file && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive mt-3"
          onClick={() => onChange(null)}
        >
          <Trash2 />
          Tirar foto
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          pick(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}
