import { GraduationCap } from 'lucide-react'

// Etiqueta "Estudante": na sidebar e no perfil (quem está logado). Amarela, como no Design System.
export const StudentBadge = () => (
  <span className="bg-warning-light text-warning-dark inline-flex rounded-md px-1.5 py-px text-[11px] font-semibold">
    Estudante
  </span>
)

// No atendimento: maior, com ícone e borda, para não passar batido
export const StudentVisitBadge = () => (
  <span className="bg-warning-light text-warning-dark border-warning/50 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold">
    <GraduationCap className="size-3.5" />
    Feito por estudante
  </span>
)
