import { Link, useMatchRoute, type LinkProps } from '@tanstack/react-router'
import { House, LogOut, PawPrint, Users, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserCard } from '@/components/layout/user-card'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useSignOut } from '@/features/auth/hooks'

interface NavItem {
  label: string
  to: LinkProps['to']
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Início', to: '/', icon: House },
  { label: 'Pacientes', to: '/patients', icon: PawPrint },
  { label: 'Tutores', to: '/guardians', icon: Users },
]

// Item ativo: fundo verde claro, texto verde escuro e a barrinha de 3px à esquerda
const itemClass =
  'relative h-10 gap-3 px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-brand-100 data-[active=true]:font-semibold data-[active=true]:text-brand-600 data-[active=true]:before:absolute data-[active=true]:before:top-1/2 data-[active=true]:before:left-0 data-[active=true]:before:h-5 data-[active=true]:before:w-[3px] data-[active=true]:before:-translate-y-1/2 data-[active=true]:before:rounded-r data-[active=true]:before:bg-brand-500 [&>svg]:size-4.5'

export const AppSidebar = () => {
  const matchRoute = useMatchRoute()
  const signOut = useSignOut()
  // No celular o menu é uma gaveta. Ela fecha quando a pessoa escolhe a tela.
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-5 py-5">
        <Logo />
      </SidebarHeader>

      <SidebarContent>
        <div className="border-b px-4 py-3">
          <UserCard />
        </div>

        <SidebarGroup className="px-3">
          <SidebarGroupLabel className="text-grey-500 text-[11px] font-bold">
            Menu
          </SidebarGroupLabel>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  asChild
                  className={itemClass}
                  isActive={
                    !!matchRoute({ to: item.to, fuzzy: item.to !== '/' })
                  }
                >
                  <Link to={item.to} onClick={() => setOpenMobile(false)}>
                    <item.icon />
                    {item.label}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className={itemClass}
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
            >
              <LogOut />
              Sair
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
