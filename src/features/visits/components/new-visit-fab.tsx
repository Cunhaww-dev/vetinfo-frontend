import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { createPortal } from 'react-dom'

interface NewVisitFabProps {
  patientId: string
}

// Só no celular: o botão de novo atendimento fica sempre à mão, em cima
// do menu de baixo, sem precisar rolar até a aba de atendimentos.
// Vai para o body: dentro da página, a animação de entrada (transform)
// prende o "fixed" nela, e o botão rolaria junto.
export const NewVisitFab = ({ patientId }: NewVisitFabProps) =>
  createPortal(
    <Link
      to="/patients/$patientId/visits/new"
      params={{ patientId }}
      className="bg-primary text-primary-foreground shadow-hover focus-visible:ring-ring/50 fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] z-20 flex h-12 items-center gap-2 rounded-full pr-5 pl-4 text-sm font-bold outline-none focus-visible:ring-3 active:scale-95 md:hidden print:hidden"
    >
      <Plus className="size-5" />
      Novo atendimento
    </Link>,
    document.body,
  )
