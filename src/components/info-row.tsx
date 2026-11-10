import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface InfoRowProps {
  icon: LucideIcon
  label: string
  children: ReactNode
}

// Linha das telas de detalhe: ícone em caixa, rótulo pequeno e o valor
export const InfoRow = ({ icon: Icon, label, children }: InfoRowProps) => (
  <div className="flex gap-3">
    <div className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
      <Icon className="size-4" />
    </div>
    <div className="min-w-0">
      <p className="text-muted-foreground text-xs">{label}</p>
      <div className="font-medium break-words">{children}</div>
    </div>
  </div>
)

export const NotInformed = () => (
  <span className="text-muted-foreground">Não informado</span>
)
