import { Camera, ImageUp, Loader2, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { checkFile } from '@/lib/files'
import type { Patient } from '@/types/models'
import { useChangePatientPhoto } from '../hooks'
import { PatientAvatar } from './patient-avatar'

// O mesmo limite e os mesmos tipos do back
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MAX_MB = 5

interface PatientPhotoProps {
  patient: Patient
  // Tamanho e forma da foto (ex.: a capa da ficha usa um círculo grande)
  className?: string
  iconClassName?: string
}

// A foto grande da ficha. O clique abre o menu para enviar, trocar ou remover.
export const PatientPhoto = ({
  patient,
  className = 'size-20 rounded-2xl',
  iconClassName = 'size-9',
}: PatientPhotoProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const changePhoto = useChangePatientPhoto(patient.id)

  const send = (file?: File) => {
    if (!file) return
    const error = checkFile(file, PHOTO_MAX_MB, PHOTO_TYPES)
    if (error) return toast.error(error)
    changePhoto.mutate(file, {
      onSuccess: () => toast.success('Foto salva'),
      onError: (failure) => toast.error(failure.message),
    })
  }

  const remove = () =>
    changePhoto.mutate(null, {
      onSuccess: () => toast.success('Foto removida'),
      onError: (failure) => toast.error(failure.message),
    })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="group focus-visible:ring-ring/50 relative shrink-0 rounded-full outline-none focus-visible:ring-3"
          aria-label={patient.photoUrl ? 'Trocar a foto' : 'Enviar uma foto'}
          disabled={changePhoto.isPending}
        >
          <PatientAvatar
            patient={patient}
            className={className}
            iconClassName={iconClassName}
          />
          <span className="bg-card shadow-soft text-muted-foreground group-hover:text-brand-600 absolute right-1 bottom-1 flex size-8 items-center justify-center rounded-full border transition-colors">
            {changePhoto.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Camera className="size-3.5" />
            )}
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => inputRef.current?.click()}>
            <ImageUp />
            {patient.photoUrl ? 'Trocar foto' : 'Enviar foto'}
          </DropdownMenuItem>
          {patient.photoUrl && (
            <DropdownMenuItem variant="destructive" onSelect={remove}>
              <Trash2 />
              Remover foto
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          send(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </>
  )
}
