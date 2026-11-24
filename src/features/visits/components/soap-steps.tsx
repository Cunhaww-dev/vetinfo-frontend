import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Soap, Visit } from '@/types/models'
import { useFinishVisit, useUpdateVisitSoap } from '../hooks'
import { SOAP_FIELDS } from '../soap'

type Step = keyof Soap

interface SoapStepsProps {
  visit: Visit
  step: Step
  onStepChange: (step: Step) => void
}

// As linhas da folha: uma a cada 32px, a mesma altura da linha do texto.
// A linha vertical à esquerda é a margem do caderno.
const sheetStyle = {
  backgroundImage: [
    'linear-gradient(to right, transparent 39px, var(--color-brand-200) 39px, var(--color-brand-200) 41px, transparent 41px)',
    'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, var(--color-border) 31px, var(--color-border) 32px)',
  ].join(', '),
  backgroundAttachment: 'local',
}

// O topo: as 4 letras em linha. Preenchida = verde cheio, atual = contorno.
// Dá para pular para qualquer etapa.
const Progress = ({
  visit,
  step,
  onStepChange,
}: Omit<SoapStepsProps, 'onStepChange'> & {
  onStepChange: (step: Step) => void
}) => (
  <ol className="flex items-start" aria-label="Etapas do SOAP">
    {SOAP_FIELDS.map(({ name, letter, label }, index) => {
      const filled = Boolean(visit.soap[name])
      const current = name === step
      return (
        <li key={name} className="flex flex-1 items-start last:flex-none">
          <button
            type="button"
            onClick={() => onStepChange(name)}
            aria-current={current ? 'step' : undefined}
            aria-label={`${label}${filled ? ', preenchido' : ''}`}
            className="group focus-visible:ring-ring/50 flex flex-col items-center gap-1.5 rounded-lg outline-none focus-visible:ring-3"
          >
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-full border-2 text-base font-extrabold transition-colors',
                filled
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'text-muted-foreground border-border bg-card',
                current && 'ring-brand-200 ring-4',
                current && !filled && 'border-brand-500 text-brand-600',
              )}
            >
              {letter}
            </span>
            <span
              className={cn(
                'text-xs font-semibold',
                current ? 'text-foreground' : 'text-muted-foreground',
                !current && 'hidden sm:block',
              )}
            >
              {label}
            </span>
          </button>
          {index < SOAP_FIELDS.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'mx-2 mt-5 h-0.5 flex-1 rounded-full',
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
  const finish = useFinishVisit(visit.id)
  const index = SOAP_FIELDS.findIndex(({ name }) => name === step)
  const field = SOAP_FIELDS[index]
  const isLast = index === SOAP_FIELDS.length - 1
  const saved = visit.soap[step] ?? ''
  // O rascunho é da etapa: trocar de etapa monta o componente de novo (key)
  const [text, setText] = useState(saved)
  const isPending = updateSoap.isPending || finish.isPending
  const error = updateSoap.error ?? finish.error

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

  const saveAndFinish = async () => {
    await save()
    await finish.mutateAsync()
    toast.success('Atendimento finalizado')
    goToVisit()
  }

  // O erro já aparece na tela. O catch só impede o "unhandled rejection".
  const run = (action: () => Promise<void>) => () => {
    action().catch(() => {})
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card rounded-2xl px-5 py-4 md:px-6">
        <Progress visit={visit} step={step} onStepChange={onStepChange} />
      </div>

      <section className="bg-card shadow-card overflow-hidden rounded-2xl">
        <header className="flex items-center gap-4 border-b px-5 py-4 md:px-6">
          <span
            aria-hidden="true"
            className="bg-brand-100 text-brand-600 flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl font-extrabold"
          >
            {field.letter}
          </span>
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs font-semibold">
              Etapa {index + 1} de {SOAP_FIELDS.length}
            </p>
            <h2 className="text-lg leading-tight font-bold">{field.label}</h2>
            <p className="text-muted-foreground text-[13px]">
              {field.question}
            </p>
          </div>
        </header>

        <label htmlFor="soap-sheet" className="sr-only">
          {field.label}
        </label>
        <textarea
          id="soap-sheet"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={field.placeholder}
          autoFocus
          spellCheck
          className="placeholder:text-muted-foreground/70 block [field-sizing:content] min-h-[320px] w-full resize-none bg-transparent py-0 pr-5 pl-[52px] text-[15px] leading-8 outline-none md:pr-6"
          style={sheetStyle}
        />
      </section>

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
              onClick={run(saveAndFinish)}
            >
              {isPending ? <Loader2 className="animate-spin" /> : <Check />}
              Salvar e finalizar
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
