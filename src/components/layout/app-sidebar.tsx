import {
  Link,
  useLocation,
  useMatchRoute,
  type LinkProps,
} from '@tanstack/react-router'
import {
  House,
  KeyRound,
  PawPrint,
  Share2,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { MotionConfig, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Logo } from '@/components/logo'
import { LogoMark } from '@/components/logo-mark'
import { SpeciesIcon } from '@/components/species-icon'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { recentPatientsQuery } from '@/features/visits/hooks'

interface NavItem {
  label: string
  to: LinkProps['to']
  icon: LucideIcon
  // Começos de URL que pertencem à seção. O atendimento aberto (/visits/...)
  // acende "Atendimentos", junto com a lista.
  paths: string[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Início', to: '/', icon: House, paths: [] },
  {
    label: 'Pacientes',
    to: '/patients',
    icon: PawPrint,
    paths: ['/patients'],
  },
  {
    label: 'Atendimentos',
    to: '/visits',
    icon: Stethoscope,
    paths: ['/visits'],
  },
  { label: 'Tutores', to: '/guardians', icon: Users, paths: ['/guardians'] },
  {
    label: 'Compartilhamentos',
    to: '/shares',
    icon: Share2,
    paths: ['/shares'],
  },
  {
    label: 'Pedidos de acesso',
    to: '/access-requests',
    icon: KeyRound,
    paths: ['/access-requests'],
  },
]

// Item ativo: texto verde escuro. O fundo verde claro e a barrinha de 3px
// ficam no <ActiveIndicator>, que desliza de um item para o outro.
// Fechada (só ícones), o item vira um quadrado de 40px com o ícone no meio.
const itemClass =
  'relative isolate h-10 gap-3 px-3 text-sm font-medium text-muted-foreground transition-[color,background-color,scale] active:scale-[0.98] hover:bg-muted hover:text-foreground data-[active=true]:bg-transparent data-[active=true]:font-semibold data-[active=true]:text-brand-600 [&>svg]:size-4.5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-[11px]!'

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
  // Nos últimos atendimentos, o ativo fica só com o texto verde: 2 barras disputariam o olho.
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

// "Últimos atendimentos": os 3 pacientes com o atendimento mais novo (rota do back).
// useQuery, e não a versão suspense: a sidebar não segura a tela enquanto carrega.
// Ela só aparece quando os dados chegam.
const RecentPatients = () => {
  const { data: recent = [] } = useQuery(recentPatientsQuery)
  const matchRoute = useMatchRoute()

  if (recent.length === 0) return null

  return (
    <SidebarGroup className="px-3">
      <SidebarGroupLabel className={groupLabelClass}>
        Últimos atendimentos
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
            <SpeciesIcon species={patient.species.name} />
            <span>{patient.name}</span>
          </NavLink>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

// A pata do logo abre o menu: na sidebar fechada e no header do celular
// (lá o menu é uma gaveta). O toggleSidebar já sabe qual dos 2 abrir.
export const PawMenuButton = ({
  className,
  side,
}: {
  className?: string
  side: 'right' | 'bottom'
}) => {
  const { toggleSidebar } = useSidebar()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Abrir o menu"
          className={cn(
            'hover:bg-muted focus-visible:ring-ring/50 flex size-10 shrink-0 items-center justify-center rounded-lg transition-[background-color,scale] outline-none focus-visible:ring-3 active:scale-95',
            className,
          )}
        >
          <LogoMark className="h-7 w-8" />
        </button>
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={8}>
        Abrir o menu
      </TooltipContent>
    </Tooltip>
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
      <Sidebar collapsible="icon" className="print:hidden">
        {/* 64px, a mesma altura do header da página: as 2 bordas formam uma linha só.
            Aberta: o logo (vai para o início) e o botão de fechar (ou Ctrl+B).
            Fechada: só a pata, que abre a sidebar de novo. */}
        <SidebarHeader className="h-16 shrink-0 flex-row items-center justify-between gap-2 border-b py-0 pr-3 pl-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Link
            to="/"
            aria-label="VetInfo, início"
            className="min-w-0 group-data-[collapsible=icon]:hidden"
          >
            <Logo compact />
          </Link>
          <SidebarTrigger
            title="Fechar o menu (Ctrl+B)"
            className="text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden"
          />
          <PawMenuButton
            side="right"
            className="hidden group-data-[collapsible=icon]:flex"
          />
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

        {/* A borda da sidebar também abre e fecha (clique) */}
        <SidebarRail />
      </Sidebar>
    </MotionConfig>
  )
}
