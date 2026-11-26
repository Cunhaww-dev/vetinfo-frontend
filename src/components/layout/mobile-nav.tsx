import { Link, useLocation, type LinkProps } from '@tanstack/react-router'
import {
  House,
  PawPrint,
  Share2,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Item {
  label: string
  to: LinkProps['to']
  icon: LucideIcon
  paths: string[]
}

const ITEMS: Item[] = [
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
  { label: 'Códigos', to: '/shares', icon: Share2, paths: ['/shares'] },
]

const itemClass =
  'flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-semibold transition-[color,scale] outline-none active:scale-95 focus-visible:text-brand-600'

// Menu de baixo no celular. O vet usa o celular durante o atendimento, e o
// polegar alcança o rodapé melhor que a gaveta da sidebar. Some a partir do md.
// A busca fica só no header (a lupa no topo), para não repetir o botão aqui.
export const MobileNav = () => {
  const { pathname } = useLocation()
  const isActive = (item: Item) =>
    item.to === '/'
      ? pathname === '/'
      : item.paths.some((path) => pathname.startsWith(path))

  const link = (item: Item) => (
    <Link
      key={item.label}
      to={item.to}
      className={cn(
        itemClass,
        isActive(item) ? 'text-brand-600' : 'text-muted-foreground',
      )}
    >
      <item.icon className="size-5" />
      {item.label}
    </Link>
  )

  return (
    <nav
      aria-label="Menu principal"
      className="bg-card/95 fixed inset-x-0 bottom-0 z-20 flex border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden"
    >
      {ITEMS.map(link)}
    </nav>
  )
}
