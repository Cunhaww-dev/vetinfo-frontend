import { BadgeCheck, ChevronsUpDown, LogOut } from 'lucide-react'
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
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { ActivateCrmvDialog } from '@/features/auth/components/activate-crmv-dialog'
import { formatCrmv } from '@/features/auth/crmv'
import { useCurrentUser, useSignOut } from '@/features/auth/hooks'
import { initials } from '@/lib/format'

const Avatar = ({ name }: { name: string }) => (
  <div className="border-brand-500/20 bg-brand-500/15 text-brand-600 flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
    {initials(name)}
  </div>
)

// O usuário no rodapé da sidebar. O clique abre o menu da conta:
// "Ativar CRMV" (só estudante) e "Sair".
export const NavUser = () => {
  const user = useCurrentUser()
  const signOut = useSignOut()
  const { isMobile, state } = useSidebar()
  const [crmvOpen, setCrmvOpen] = useState(false)
  const isStudent = user.type === 'student'

  const subtitle =
    !isStudent && user.crmv ? (
      <span className="text-muted-foreground text-[11px]">
        {formatCrmv(user.crmv)}
      </span>
    ) : (
      <StudentBadge />
    )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {/* modal={false}: o menu fecha e o dialog do CRMV abre sem brigar pelo foco */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-muted hover:bg-muted h-14 gap-2.5 rounded-xl px-2 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-0.5!"
            >
              <Avatar name={user.name} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-semibold">
                  {user.name}
                </p>
                <div className="mt-0.5">{subtitle}</div>
              </div>
              <ChevronsUpDown className="text-muted-foreground size-4!" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64 rounded-xl"
            // Fechada, a sidebar é estreita: o menu abre do lado
            side={!isMobile && state === 'collapsed' ? 'right' : 'top'}
            align={!isMobile && state === 'collapsed' ? 'end' : 'start'}
            sideOffset={!isMobile && state === 'collapsed' ? 16 : 8}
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
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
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
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
