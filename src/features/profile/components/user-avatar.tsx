import { fileUrl } from '@/lib/api-client'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  user: { name: string; photoUrl?: string | null }
  className?: string
}

// A foto do vet ou, sem foto, as iniciais no verde claro
export const UserAvatar = ({ user, className }: UserAvatarProps) =>
  user.photoUrl ? (
    <img
      src={fileUrl(user.photoUrl)}
      alt=""
      draggable={false}
      className={cn('shrink-0 rounded-full object-cover', className)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'bg-brand-100 text-brand-600 flex shrink-0 items-center justify-center rounded-full font-bold',
        className,
      )}
    >
      {initials(user.name)}
    </span>
  )
