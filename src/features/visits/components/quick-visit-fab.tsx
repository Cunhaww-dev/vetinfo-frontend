import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { createPortal } from 'react-dom'
import { Hint } from '@/components/hint'

// O botão redondo da home: abre o atendimento rápido de qualquer ponto da
// página. No celular, fica em cima do menu de baixo.
// Vai para o body: a animação de entrada (transform) prenderia o "fixed".
// O nome aparece ao lado, ao passar o mouse (no celular não há hover).
export const QuickVisitFab = () =>
  createPortal(
    <Hint label="Novo atendimento" side="left">
      <Link
        to="/visits/new"
        aria-label="Novo atendimento"
        className="bg-primary text-primary-foreground shadow-hover focus-visible:ring-ring/50 fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] z-20 flex size-14 items-center justify-center rounded-full transition-transform outline-none hover:scale-105 focus-visible:ring-3 active:scale-95 md:right-8 md:bottom-8 print:hidden"
      >
        <Plus className="size-6" strokeWidth={2.5} />
      </Link>
    </Hint>,
    document.body,
  )
