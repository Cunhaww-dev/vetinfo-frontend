import { PawPrint } from '@/components/illustrations/paw-print'
import { cn } from '@/lib/utils'

interface LogoProps {
  subtitle?: string
  // Versão menor, para caber no header de 56px da sidebar
  compact?: boolean
}

export const Logo = ({
  subtitle = 'Prontuário digital',
  compact,
}: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <div
      className={cn(
        'bg-brand-500 shadow-brand flex shrink-0 items-center justify-center',
        compact ? 'size-8 rounded-lg' : 'size-9.5 rounded-xl',
      )}
    >
      <PawPrint className={cn('fill-white', compact ? 'size-4.5' : 'size-5')} />
    </div>
    {/* Na sidebar fechada (só ícones), fica só a pata */}
    <div className="leading-tight group-data-[collapsible=icon]:hidden">
      <p
        className={cn(
          'text-foreground font-extrabold tracking-tight',
          compact ? 'text-base' : 'text-lg',
        )}
      >
        VetInfo
      </p>
      <p className="text-grey-500 text-[11px] font-medium">{subtitle}</p>
    </div>
  </div>
)
