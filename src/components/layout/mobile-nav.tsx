import { Link, useLocation, type LinkProps } from '@tanstack/react-router'
import {
  House,
  PawPrint,
  Search,
  Share2,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { openGlobalSearch } from './global-search'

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
    paths: ['/patients', '/visits'],
  },
  { label: 'Tutores', to: '/guardians', icon: Users, paths: ['/guardians'] },
  { label: 'Códigos', to: '/shares', icon: Share2, paths: ['/shares'] },
]

const itemClass =
  'flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-semibold transition-colors outline-none focus-visible:text-brand-600'

// Menu de baixo no celular. O vet usa o celular durante o atendimento, e o
// polegar alcança o rodapé melhor que a gaveta da sidebar. Some a partir do md.
export const MobileNav = () => {
  const { pathname } = useLocation()
  const isActive = (item: Item) =>
    item.to === '/'
      ? pathname === '/'
      : item.paths.some((path) => pathname.startsWith(path))

  const [home, patients, ...rest] = ITEMS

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
      {link(home)}
      {link(patients)}
      {/* A busca no meio, em destaque: é o caminho mais rápido até a ficha */}
      <button
        type="button"
        onClick={openGlobalSearch}
        className={cn(itemClass, 'text-muted-foreground')}
      >
        <span className="bg-brand-500 shadow-brand -mt-5 flex size-11 items-center justify-center rounded-full text-white">
          <Search className="size-5" />
        </span>
        Buscar
      </button>
      {rest.map(link)}
    </nav>
  )
}
