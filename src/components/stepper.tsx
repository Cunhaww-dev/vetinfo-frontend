import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface Step<T extends string> {
  name: T
  label: string
  // O que vai dentro da bolinha. Sem ele, vai o número da etapa.
  mark?: ReactNode
  done: boolean
}

interface StepperProps<T extends string> {
  steps: Step<T>[]
  current: T
  onStepChange: (step: T) => void
  label: string
}

// As etapas em linha, pequenas. Feita = verde cheio, atual = contorno verde
// com o nome ao lado. No celular, só a atual mostra o nome.
export const Stepper = <T extends string>({
  steps,
  current,
  onStepChange,
  label,
}: StepperProps<T>) => (
  <ol className="flex items-center" aria-label={label}>
    {steps.map((step, index) => {
      const isCurrent = step.name === current
      return (
        <li key={step.name} className="flex flex-1 items-center last:flex-none">
          <button
            type="button"
            onClick={() => onStepChange(step.name)}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`${step.label}${step.done ? ', feito' : ''}`}
            className="focus-visible:ring-ring/50 flex items-center gap-2 rounded-full outline-none focus-visible:ring-3"
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-colors',
                step.done
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'text-muted-foreground border-border bg-card',
                isCurrent && !step.done && 'border-brand-500 text-brand-600',
              )}
            >
              {step.mark ??
                (step.done && !isCurrent ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : (
                  index + 1
                ))}
            </span>
            <span
              className={cn(
                'text-[13px] font-semibold whitespace-nowrap',
                isCurrent ? 'text-foreground' : 'text-muted-foreground',
                !isCurrent && 'hidden md:inline',
              )}
            >
              {step.label}
            </span>
          </button>
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'mx-2 h-0.5 min-w-3 flex-1 rounded-full',
                step.done ? 'bg-brand-500' : 'bg-border',
              )}
            />
          )}
        </li>
      )
    })}
  </ol>
)
