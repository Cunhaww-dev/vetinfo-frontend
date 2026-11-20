import { LogoMark } from '@/components/logo-mark'
import { cn } from '@/lib/utils'

interface LogoProps {
  subtitle?: string
  // Versão menor, para caber no header de 56px da sidebar
  compact?: boolean
}

// A marca e o nome, como no logo oficial: "VET" verde-água e "INFO" âmbar
export const Logo = ({
  subtitle = 'Prontuário digital',
  compact,
}: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <LogoMark className={cn('shrink-0', compact ? 'h-8 w-9' : 'h-10 w-11')} />
    {/* Na sidebar fechada (só ícones), fica só a marca */}
    <div className="leading-none group-data-[collapsible=icon]:hidden">
      <p
        className={cn(
          'font-heading font-extrabold tracking-wide',
          compact ? 'text-lg' : 'text-[22px]',
        )}
      >
        <span className="text-brand-500">VET</span>
        <span className="text-amber-500">INFO</span>
      </p>
      <p className="text-grey-500 mt-1 text-[10px] font-semibold tracking-[0.18em] uppercase">
        {subtitle}
      </p>
    </div>
  </div>
)
