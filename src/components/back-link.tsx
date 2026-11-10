import { Link, type LinkProps } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'

type BackLinkProps = Pick<LinkProps, 'to' | 'params'> & {
  children: ReactNode
}

// "< Tutores" no topo das telas de detalhe e de edição
export const BackLink = ({ to, params, children }: BackLinkProps) => (
  <Link
    to={to}
    params={params}
    className="text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-1 text-[13px] font-semibold"
  >
    <ChevronLeft className="size-4" />
    {children}
  </Link>
)
