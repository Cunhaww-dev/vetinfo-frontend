import type { ReactNode } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface HintProps {
  label: string
  children: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
}

// O nome do botão que só tem ícone, ao passar o mouse ou focar com o teclado.
// No toque não aparece: o Radix não abre tooltip no toque.
export const Hint = ({ label, children, side = 'top' }: HintProps) => (
  <Tooltip>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent side={side}>{label}</TooltipContent>
  </Tooltip>
)
