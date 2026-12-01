import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Soap, Visit } from '@/types/models'
import { useUpdateVisitSoap } from '../hooks'
import { SOAP_FIELDS } from '../soap'
import { SoapSheet } from './soap-sheet'

type Step = keyof Soap

interface SoapStepsProps {
  visit: Visit
  step: Step
  onStepChange: (step: Step) => void
}

// O topo: as 4 letras em linha, pequenas. Preenchida = verde cheio,
// atual = contorno verde com o nome ao lado. Dá para pular para qualquer etapa.
const Progress = ({ visit, step, onStepChange }: SoapStepsProps) => (
  <ol className="flex items-center" aria-label="Etapas do SOAP">
    {SOAP_FIELDS.map(({ name, letter, label }, index) => {
      const filled = Boolean(visit.soap[name])
      const current = name === step
      return (
        <li key={name} className="flex flex-1 items-center last:flex-none">
          <button
            type="button"
            onClick={() => onStepChange(name)}
            aria-current={current ? 'step' : undefined}
            aria-label={`${label}${filled ? ', preenchido' : ''}`}
            className="focus-visible:ring-ring/50 flex items-center gap-2 rounded-full outline-none focus-visible:ring-3"
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-colors',
                filled
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'text-muted-foreground border-border bg-card',
                current && !filled && 'border-brand-500 text-brand-600',
              )}
            >
              {letter}
            </span>
            <span
              className={cn(
                'text-[13px] font-semibold',
                current ? 'text-foreground' : 'text-muted-foreground',
                !current && 'hidden md:inline',
              )}
            >
              {label}
            </span>
          </button>
          {index < SOAP_FIELDS.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'mx-2 h-0.5 min-w-3 flex-1 rounded-full',
                filled ? 'bg-brand-500' : 'bg-border',
              )}
            />
          )}
        </li>
      )
    })}
  </ol>
)

// O SOAP em 4 etapas. Cada "Salvar e continuar" grava só a parte da etapa,
// então o vet pode parar no meio e continuar depois sem perder nada.
export const SoapSteps = ({ visit, step, onStepChange }: SoapStepsProps) => {
  const navigate = useNavigate()
  const updateSoap = useUpdateVisitSoap(visit.id)
  const index = SOAP_FIELDS.findIndex(({ name }) => name === step)
  const field = SOAP_FIELDS[index]
  const isLast = index === SOAP_FIELDS.length - 1
  const saved = visit.soap[step] ?? ''
  // O rascunho é da etapa: trocar de etapa monta o componente de novo (key)
  const [text, setText] = useState(saved)
  const isPending = updateSoap.isPending
  const error = updateSoap.error

  const goToVisit = () =>
    navigate({ to: '/visits/$visitId', params: { visitId: visit.id } })

  // Só chama a API se o texto mudou
  const save = async () => {
    if (text.trim() !== saved.trim())
      await updateSoap.mutateAsync({ [step]: text.trim() || null })
  }

  const saveAndGo = async (next: Step) => {
    await save()
    onStepChange(next)
  }

  const saveAndLeave = async () => {
    await save()
    toast.success('SOAP salvo')
    goToVisit()
  }

  // O SOAP acabou, mas o atendimento não: na tela dele o vet ainda prescreve,
  // registra vacinas e anexos. O "Finalizar" fica no fim daquela tela.
  const saveAndReview = async () => {
    await save()
    toast.success('SOAP concluído', {
      description: 'Prescreva, registre vacinas e anexos, e finalize no fim.',
    })
    goToVisit()
  }

  // O erro já aparece na tela. O catch só impede o "unhandled rejection".
  const run = (action: () => Promise<void>) => () => {
    action().catch(() => {})
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card rounded-2xl px-4 py-3 md:px-5">
        <Progress visit={visit} step={step} onStepChange={onStepChange} />
      </div>

      <SoapSheet
        id="soap-sheet"
        field={field}
        stepLabel={`Etapa ${index + 1} de ${SOAP_FIELDS.length}`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        autoFocus
      />

      {error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {error.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {index > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            disabled={isPending}
            onClick={run(() => saveAndGo(SOAP_FIELDS[index - 1].name))}
          >
            <ArrowLeft />
            Voltar
          </Button>
        )}
        <div className="ml-auto flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={run(saveAndLeave)}
          >
            Salvar e sair
          </Button>
          {isLast ? (
            <Button
              type="button"
              size="lg"
              disabled={isPending}
              onClick={run(saveAndReview)}
            >
              {isPending ? <Loader2 className="animate-spin" /> : <Check />}
              Concluir SOAP
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              disabled={isPending}
              onClick={run(() => saveAndGo(SOAP_FIELDS[index + 1].name))}
            >
              {isPending && <Loader2 className="animate-spin" />}
              Salvar e continuar
              {!isPending && <ArrowRight />}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
