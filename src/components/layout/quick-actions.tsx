import { Link, type LinkProps } from '@tanstack/react-router'
import { PawPrint, Search, UserPlus, type LucideIcon } from 'lucide-react'

interface QuickAction {
  title: string
  description: string
  to: LinkProps['to']
  icon: LucideIcon
  // Fundo e cor do ícone: cada ação tem a sua cor semântica
  tone: string
}

// O atendimento começa na tela do paciente. Por isso a 3ª ação é a busca.
const ACTIONS: QuickAction[] = [
  {
    title: 'Cadastrar paciente',
    description: 'Espécie, raça, sexo e tutor',
    to: '/patients/new',
    icon: PawPrint,
    tone: 'bg-brand-100 text-brand-600',
  },
  {
    title: 'Cadastrar tutor',
    description: 'Contato e endereço do responsável',
    to: '/guardians/new',
    icon: UserPlus,
    tone: 'bg-info-light text-info',
  },
  {
    title: 'Buscar paciente',
    description: 'Abra a ficha e registre o atendimento',
    to: '/patients',
    icon: Search,
    tone: 'bg-purple-light text-purple',
  },
]

export const QuickActions = () => (
  <nav aria-label="Ações rápidas" className="grid gap-4 sm:grid-cols-3">
    {ACTIONS.map(({ title, description, to, icon: Icon, tone }) => (
      <Link
        key={title}
        to={to}
        className="bg-card shadow-card hover:shadow-hover focus-visible:ring-ring/50 flex items-center gap-4 rounded-2xl p-5 transition-[box-shadow,translate,scale] outline-none hover:-translate-y-0.5 focus-visible:ring-3 active:scale-[0.98]"
      >
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-bold">{title}</p>
          <p className="text-muted-foreground text-[13px]">{description}</p>
        </div>
      </Link>
    ))}
  </nav>
)
