import { LogoMark } from '@/components/logo-mark'
import { cn } from '@/lib/utils'

interface LogoProps {
  // Uma linha embaixo do nome, só onde ela explica algo (a página pública)
  subtitle?: string
  // Versão menor, para caber no header de 56px da sidebar
  compact?: boolean
}

// O logo oficial: a marca e o nome "VETINFO", com o "INFO" na cor do coração
export const Logo = ({ subtitle, compact }: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <LogoMark className={cn('shrink-0', compact ? 'h-8 w-10' : 'h-10 w-12')} />
    {/* Na sidebar fechada (só ícones), fica só a marca */}
    <div className="group-data-[collapsible=icon]:hidden">
      <img
        src="/brand/vetinfo-wordmark.png"
        alt="VetInfo"
        draggable={false}
        className={cn('w-auto', compact ? 'h-4' : 'h-5')}
      />
      {subtitle && (
        <p className="text-muted-foreground mt-1 text-xs">{subtitle}</p>
      )}
    </div>
  </div>
)
