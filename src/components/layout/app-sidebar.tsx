import {
  Link,
  useLocation,
  useMatchRoute,
  type LinkProps,
} from '@tanstack/react-router'
import { House, PawPrint, Users, type LucideIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { MotionConfig, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { NavUser } from '@/components/layout/nav-user'
import { Logo } from '@/components/logo'
import { SpeciesIcon } from '@/components/species-icon'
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
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { catalogQuery } from '@/features/catalog/hooks'
import { recentPatientsQuery } from '@/features/visits/hooks'

interface NavItem {
  label: string
  to: LinkProps['to']
  icon: LucideIcon
  // Começos de URL que pertencem à seção. O atendimento (/visits/...)
  // é parte da ficha do paciente, então ele acende "Pacientes".
  paths: string[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Início', to: '/', icon: House, paths: [] },
  {
    label: 'Pacientes',
    to: '/patients',
    icon: PawPrint,
    paths: ['/patients', '/visits'],
  },
  { label: 'Tutores', to: '/guardians', icon: Users, paths: ['/guardians'] },
]

// Item ativo: texto verde escuro. O fundo verde claro e a barrinha de 3px
// ficam no <ActiveIndicator>, que desliza de um item para o outro.
// Fechada (só ícones), o item vira um quadrado de 40px com o ícone no meio.
const itemClass =
  'relative isolate h-10 gap-3 px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground data-[active=true]:bg-transparent data-[active=true]:font-semibold data-[active=true]:text-brand-600 [&>svg]:size-4.5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-[11px]!'

// O único movimento automático da sidebar: ao trocar de tela, o fundo e a
// barrinha escorregam até o novo item. O layoutId faz o motion animar a troca.
const ActiveIndicator = () => (
  <motion.span
    layoutId="sidebar-active"
    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
    className="bg-brand-100 absolute inset-0 -z-10 rounded-lg"
  >
    <span className="bg-brand-500 absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r" />
  </motion.span>
)

interface NavLinkProps {
  label: string
  isActive: boolean
  // O fundo e a barrinha marcam só a seção (Início, Pacientes, Tutores).
  // Nos atendidos há pouco, o ativo fica só com o texto verde: 2 barras disputariam o olho.
  withIndicator?: boolean
  children: ReactNode
  link: Pick<LinkProps, 'to' | 'params'>
}

const NavLink = ({
  label,
  isActive,
  withIndicator,
  children,
  link,
}: NavLinkProps) => {
  // No celular o menu é uma gaveta. Ela fecha quando a pessoa escolhe a tela.
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenuItem>
      {/* Fechada, o nome aparece ao passar o mouse no ícone */}
      <SidebarMenuButton
        asChild
        className={itemClass}
        isActive={isActive}
        tooltip={{ children: label, sideOffset: 12 }}
      >
        <Link {...link} onClick={() => setOpenMobile(false)}>
          {isActive && withIndicator && <ActiveIndicator />}
          {children}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

const groupLabelClass = 'text-grey-500 text-[11px] font-bold'

// "Atendidos há pouco": os 3 pacientes com o atendimento mais novo (rota do back).
// useQuery, e não a versão suspense: a sidebar não segura a tela enquanto carrega.
// Ela só aparece quando os dados chegam.
const RecentPatients = () => {
  const { data: recent = [] } = useQuery(recentPatientsQuery)
  // O item só traz o breedId. A espécie (para o ícone) vem do catálogo.
  const { data: catalog } = useQuery(catalogQuery)
  const matchRoute = useMatchRoute()

  if (recent.length === 0) return null

  return (
    <SidebarGroup className="px-3">
      <SidebarGroupLabel className={groupLabelClass}>
        Atendidos há pouco
      </SidebarGroupLabel>
      <SidebarMenu>
        {recent.map(({ patient }) => (
          <NavLink
            key={patient.id}
            label={patient.name}
            isActive={
              !!matchRoute({
                to: '/patients/$patientId',
                params: { patientId: patient.id },
                fuzzy: true,
              })
            }
            link={{
              to: '/patients/$patientId',
              params: { patientId: patient.id },
            }}
          >
            <SpeciesIcon
              species={
                catalog?.byBreedId.get(patient.breedId)?.species.name ?? ''
              }
            />
            <span>{patient.name}</span>
          </NavLink>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

export const AppSidebar = () => {
  const { pathname } = useLocation()
  const isSectionActive = (item: NavItem) =>
    item.to === '/'
      ? pathname === '/'
      : item.paths.some((path) => pathname.startsWith(path))

  return (
    // reducedMotion="user": quem pediu menos movimento no sistema não vê o deslize
    <MotionConfig reducedMotion="user">
      <Sidebar collapsible="icon">
        {/* 56px, a mesma altura do header da página: as 2 bordas formam uma linha só.
            Fechada, a pata de 32px fica no meio da sidebar de 64px (16px de cada lado). */}
        <SidebarHeader className="h-14 shrink-0 justify-center border-b px-5 py-0 transition-[padding] group-data-[collapsible=icon]:px-4">
          <Link to="/" aria-label="VetInfo, início">
            <Logo compact />
          </Link>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup className="px-3 pt-3">
            <SidebarGroupLabel className={groupLabelClass}>
              Menu
            </SidebarGroupLabel>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.label}
                  label={item.label}
                  withIndicator
                  isActive={isSectionActive(item)}
                  link={{ to: item.to }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <RecentPatients />
        </SidebarContent>

        <SidebarFooter className="border-t p-3">
          <NavUser />
        </SidebarFooter>

        {/* A borda da sidebar também abre e fecha (clique) */}
        <SidebarRail />
      </Sidebar>
    </MotionConfig>
  )
}
