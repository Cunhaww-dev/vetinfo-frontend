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
import { cn } from '@/lib/utils'
import type { User } from '@/types/models'
import { useChangeProfilePhoto } from '../hooks'
import { UserAvatar } from './user-avatar'

// O mesmo limite e os mesmos tipos do back
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MAX_MB = 5

interface ProfilePhotoProps {
  user: User
  className?: string
}

// A foto da capa, na aba "Editar dados". O clique abre o menu para enviar,
// trocar ou remover. A câmera cobre a foto ao passar o mouse.
export const ProfilePhoto = ({ user, className }: ProfilePhotoProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const changePhoto = useChangeProfilePhoto()

  const send = (file: File | null) => {
    if (file) {
      const error = checkFile(file, PHOTO_MAX_MB, PHOTO_TYPES)
      if (error) return toast.error(error)
    }
    changePhoto.mutate(file, {
      onSuccess: () => toast.success(file ? 'Foto salva' : 'Foto removida'),
      onError: (failure) => toast.error(failure.message),
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={changePhoto.isPending}
          aria-label={user.photoUrl ? 'Trocar a foto' : 'Enviar uma foto'}
          className={cn(
            'group focus-visible:ring-ring/50 relative shrink-0 rounded-full outline-none focus-visible:ring-3',
            className,
          )}
        >
          <UserAvatar user={user} className="size-full text-[length:inherit]" />
          <span className="bg-foreground/70 absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:opacity-100 group-data-[state=open]:opacity-100">
            {changePhoto.isPending ? (
              <Loader2 className="size-6 animate-spin" />
            ) : (
              <>
                <Camera className="size-6" />
                {user.photoUrl ? 'Trocar foto' : 'Enviar foto'}
              </>
            )}
          </span>
          {/* No celular não há hover: a câmera pequena mostra que dá para clicar */}
          <span className="bg-card text-muted-foreground shadow-soft absolute right-1 bottom-1 flex size-8 items-center justify-center rounded-full border md:hidden">
            <Camera className="size-4" />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => inputRef.current?.click()}>
            <ImageUp />
            {user.photoUrl ? 'Trocar foto' : 'Enviar foto'}
          </DropdownMenuItem>
          {user.photoUrl && (
            <DropdownMenuItem variant="destructive" onSelect={() => send(null)}>
              <Trash2 />
              Remover foto
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="sr-only">JPEG, PNG ou WEBP, até {PHOTO_MAX_MB} MB</p>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          send(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />
    </>
  )
}
