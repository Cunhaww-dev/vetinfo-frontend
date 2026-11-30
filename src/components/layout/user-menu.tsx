import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { StudentBadge } from '@/components/student-badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ActivateCrmvDialog } from '@/features/auth/components/activate-crmv-dialog'
import { formatCrmv } from '@/features/auth/crmv'
import { useCurrentUser, useSignOut } from '@/features/auth/hooks'
import { UserAvatar } from '@/features/profile/components/user-avatar'
import { profileQuery } from '@/features/profile/hooks'

// A foto vem do perfil. Enquanto ele não chega, ficam as iniciais da sessão.
const Avatar = ({ name }: { name: string }) => {
  const { data: profile } = useQuery(profileQuery)
  return (
    <UserAvatar
      user={{ name, photoUrl: profile?.photoUrl }}
      className="size-9 text-xs"
    />
  )
}

// O usuário no canto do header, como no Minimals. O clique abre o menu da
// conta: nome, e-mail, CRMV, "Meu perfil", "Ativar CRMV" (só estudante) e "Sair".
export const UserMenu = () => {
  const user = useCurrentUser()
  const signOut = useSignOut()
  const [crmvOpen, setCrmvOpen] = useState(false)
  const isStudent = user.type === 'student'

  return (
    <>
      {/* modal={false}: o menu fecha e o dialog do CRMV abre sem brigar pelo foco */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className="focus-visible:ring-ring/50 hover:ring-brand-500/30 data-[state=open]:ring-brand-500/40 rounded-full p-0.5 ring-2 ring-transparent transition-shadow outline-none focus-visible:ring-3"
          aria-label={`Conta de ${user.name}`}
        >
          <Avatar name={user.name} />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-64 rounded-xl"
        >
          <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
            <Avatar name={user.name} />
            <div className="min-w-0 leading-tight">
              <p className="text-foreground truncate text-[13px] font-semibold">
                {user.name}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                {user.email}
              </p>
              <div className="mt-1">
                {!isStudent && user.crmv ? (
                  <span className="text-muted-foreground text-[11px]">
                    {formatCrmv(user.crmv)}
                  </span>
                ) : (
                  <StudentBadge />
                )}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/profile">
              <UserRound />
              Meu perfil
            </Link>
          </DropdownMenuItem>
          {isStudent && (
            <DropdownMenuItem onSelect={() => setCrmvOpen(true)}>
              <BadgeCheck />
              Ativar CRMV
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            disabled={signOut.isPending}
            onSelect={() => signOut.mutate()}
          >
            <LogOut />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ActivateCrmvDialog open={crmvOpen} onOpenChange={setCrmvOpen} />
    </>
  )
}
