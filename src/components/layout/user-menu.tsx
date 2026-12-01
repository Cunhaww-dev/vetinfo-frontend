import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  BadgeCheck,
  ChevronRight,
  Loader2,
  Lock,
  LogOut,
  UserPen,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { StudentBadge } from '@/components/student-badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ActivateCrmvDialog } from '@/features/auth/components/activate-crmv-dialog'
import { formatCrmv } from '@/features/auth/crmv'
import { useCurrentUser, useSignOut } from '@/features/auth/hooks'
import { UserAvatar } from '@/features/profile/components/user-avatar'
import { profileQuery } from '@/features/profile/hooks'
import { cn } from '@/lib/utils'

// A foto vem do perfil. Enquanto ele não chega, ficam as iniciais da sessão.
const useAvatarUser = (name: string) => {
  const { data: profile } = useQuery(profileQuery)
  return { name, photoUrl: profile?.photoUrl }
}

// Os atalhos do menu. Cada um abre uma aba do perfil.
const LINKS: {
  label: string
  description: string
  icon: LucideIcon
  tab?: 'edit' | 'security'
}[] = [
  { label: 'Meu perfil', description: 'Seus dados e números', icon: UserRound },
  {
    label: 'Editar dados',
    description: 'Foto, clínica e contato',
    icon: UserPen,
    tab: 'edit',
  },
  {
    label: 'Segurança',
    description: 'Trocar a senha',
    icon: Lock,
    tab: 'security',
  },
]

const itemClass =
  'group/item cursor-pointer gap-3 rounded-lg px-2.5 py-2 focus:bg-muted [&_svg:not([class*=size-])]:size-4.5'

// O ícone do item num quadradinho cinza, que fica verde ao passar o mouse
const ItemIcon = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="bg-muted text-muted-foreground group-focus/item:bg-brand-100 group-focus/item:text-brand-600 flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors">
    <Icon />
  </span>
)

// O usuário no canto do header, como no Minimals: a foto com um anel verde.
// O clique abre o menu da conta: quem está logado, os atalhos do perfil,
// "Ativar CRMV" (só estudante) e "Sair".
export const UserMenu = () => {
  const user = useCurrentUser()
  const avatarUser = useAvatarUser(user.name)
  const signOut = useSignOut()
  const [crmvOpen, setCrmvOpen] = useState(false)
  const isStudent = user.type === 'student'

  return (
    <>
      {/* modal={false}: o menu fecha e o dialog do CRMV abre sem brigar pelo foco */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`Conta de ${user.name}`}
          className="group focus-visible:ring-ring/50 rounded-full transition-[scale] outline-none focus-visible:ring-3 active:scale-95"
        >
          {/* O anel: um degradê verde em volta, com uma folga branca até a foto */}
          <span className="from-brand-400 to-brand-700 group-data-[state=open]:from-brand-500 block rounded-full bg-linear-135 p-[2px] transition-shadow group-hover:shadow-[0_0_0_4px_var(--color-brand-100)] group-data-[state=open]:shadow-[0_0_0_4px_var(--color-brand-100)]">
            <span className="bg-card block rounded-full p-[2px]">
              <UserAvatar user={avatarUser} className="size-8 text-xs" />
            </span>
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={10}
          className="w-72 rounded-2xl p-2"
        >
          {/* Quem está logado */}
          <div className="flex items-center gap-3 px-2.5 pt-2.5 pb-3.5">
            <span className="from-brand-400 to-brand-700 rounded-full bg-linear-135 p-[2px]">
              <span className="bg-card block rounded-full p-[2px]">
                <UserAvatar user={avatarUser} className="size-11 text-sm" />
              </span>
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="text-muted-foreground mt-0.5 truncate text-xs">
                {user.email}
              </p>
              <div className="mt-1.5">
                {!isStudent && user.crmv ? (
                  <span className="bg-brand-50 text-brand-700 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold">
                    <BadgeCheck className="size-3" />
                    {formatCrmv(user.crmv)}
                  </span>
                ) : (
                  <StudentBadge />
                )}
              </div>
            </div>
          </div>

          <DropdownMenuSeparator className="mx-1 my-1" />

          <div className="flex flex-col gap-0.5 py-1">
            {LINKS.map(({ label, description, icon, tab }) => (
              <DropdownMenuItem key={label} asChild className={itemClass}>
                <Link to="/profile" search={tab ? { tab } : {}}>
                  <ItemIcon icon={icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{label}</span>
                    <span className="text-muted-foreground block text-xs">
                      {description}
                    </span>
                  </span>
                  <ChevronRight className="text-muted-foreground size-4! opacity-0 transition-opacity group-focus/item:opacity-100" />
                </Link>
              </DropdownMenuItem>
            ))}
            {isStudent && (
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => setCrmvOpen(true)}
              >
                <ItemIcon icon={BadgeCheck} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Ativar CRMV</span>
                  <span className="text-muted-foreground block text-xs">
                    Para atender como veterinário
                  </span>
                </span>
              </DropdownMenuItem>
            )}
          </div>

          <DropdownMenuSeparator className="mx-1 my-1" />

          {/* Sair: um botão vermelho claro, longe dos atalhos */}
          <DropdownMenuItem
            disabled={signOut.isPending}
            onSelect={() => signOut.mutate()}
            className={cn(
              'bg-error-light/60 text-error focus:bg-error-light focus:text-error mt-1 cursor-pointer justify-center gap-2 rounded-lg py-2.5 font-semibold [&_svg]:text-current!',
            )}
          >
            {signOut.isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <LogOut />
            )}
            Sair da conta
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ActivateCrmvDialog open={crmvOpen} onOpenChange={setCrmvOpen} />
    </>
  )
}
