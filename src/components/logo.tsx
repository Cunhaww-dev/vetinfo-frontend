import { LogoMark } from '@/components/logo-mark'
import { cn } from '@/lib/utils'

interface LogoProps {
  // Uma linha embaixo do nome, só onde ela explica algo (a página pública)
  subtitle?: string
  // Versão menor, para caber no header de 56px da sidebar
  compact?: boolean
}

// A marca e o nome: "Vet" verde-água e "Info" âmbar
export const Logo = ({ subtitle, compact }: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <LogoMark className={cn('shrink-0', compact ? 'h-8 w-9' : 'h-10 w-11')} />
    {/* Na sidebar fechada (só ícones), fica só a marca */}
    <div className="leading-none group-data-[collapsible=icon]:hidden">
      <p
        className={cn(
          'font-heading font-black tracking-tight',
          compact ? 'text-xl' : 'text-2xl',
        )}
      >
        <span className="text-brand-600">Vet</span>
        <span className="text-amber-600">Info</span>
      </p>
      {subtitle && (
        <p className="text-muted-foreground mt-1 text-xs">{subtitle}</p>
      )}
    </div>
  </div>
)
