import { useCurrentUser } from '@/features/auth/hooks'
import { initials } from '@/lib/format'

// "SP12345" vira "CRMV-SP 12345", como no Design System
const formatCrmv = (crmv: string) => `CRMV-${crmv.slice(0, 2)} ${crmv.slice(2)}`

export const UserCard = () => {
  const user = useCurrentUser()

  return (
    <div className="bg-muted flex items-center gap-2.5 rounded-xl px-3 py-2.5">
      <div className="border-brand-500/20 bg-brand-500/15 text-brand-600 flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
        {initials(user.name)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-[13px] font-semibold">
          {user.name}
        </p>
        {user.type === 'professional' && user.crmv ? (
          <p className="text-muted-foreground text-[11px]">
            {formatCrmv(user.crmv)}
          </p>
        ) : (
          <span className="bg-warning-light text-warning-dark mt-0.5 inline-flex rounded-md px-1.5 py-px text-[11px] font-semibold">
            Estudante
          </span>
        )}
      </div>
    </div>
  )
}
