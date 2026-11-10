import { PawPrint } from '@/components/illustrations/paw-print'

interface LogoProps {
  subtitle?: string
}

export const Logo = ({ subtitle = 'Prontuário digital' }: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <div className="bg-brand-500 shadow-brand flex size-9.5 shrink-0 items-center justify-center rounded-xl">
      <PawPrint className="size-5 fill-white" />
    </div>
    {/* Na sidebar fechada (só ícones), fica só a pata */}
    <div className="leading-tight group-data-[collapsible=icon]:hidden">
      <p className="text-foreground text-lg font-extrabold tracking-tight">
        VetInfo
      </p>
      <p className="text-grey-500 text-[11px] font-medium">{subtitle}</p>
    </div>
  </div>
)
