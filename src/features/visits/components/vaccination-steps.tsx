import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, Loader2, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Stepper, type Step } from '@/components/stepper'
import { Button } from '@/components/ui/button'
import { VisitAttachments } from '@/features/attachments/components/visit-attachments'
import { useVisitAttachments } from '@/features/attachments/hooks'
import { VaccineForm } from '@/features/vaccines/components/vaccine-form-dialog'
import { VaccineList } from '@/features/vaccines/components/vaccine-list'
import { useVisitVaccines } from '@/features/vaccines/hooks'
import type { BodyConditionScale } from '@/lib/body-condition'
import { formatNumber } from '@/lib/format'
import type { Vaccine, Visit } from '@/types/models'
import { useFinishVisit, useUpdateVisit } from '../hooks'
import { VITAL_SIGNS } from '../vital-signs'
import { VisitForm } from './visit-form'

export const VACCINATION_STEPS = [
  'vitals',
  'vaccines',
  'files',
  'review',
] as const
export type VaccinationStep = (typeof VACCINATION_STEPS)[number]

const LABELS: Record<VaccinationStep, string> = {
  vitals: 'Sinais vitais',
  vaccines: 'Vacinas',
  files: 'Fotos e anexos',
  review: 'Revisar',
}

interface VaccinationStepsProps {
  visit: Visit
  patient: { name: string; birthDate: string; scale: BodyConditionScale }
  step: VaccinationStep
  onStepChange: (step: VaccinationStep) => void
}

// A vacinação em 4 etapas, como o SOAP. Cada etapa já fica salva:
// o vet pode sair no meio e continuar depois. Só finaliza com 1 vacina.
export const VaccinationSteps = ({
  visit,
  patient,
  step,
  onStepChange,
}: VaccinationStepsProps) => {
  const vaccines = useVisitVaccines(visit.id)
  const attachments = useVisitAttachments(visit.id)
  const done: Record<VaccinationStep, boolean> = {
    vitals: true,
    vaccines: vaccines.length > 0,
    files: attachments.length > 0,
    review: Boolean(visit.finishedAt),
  }
  const steps: Step<VaccinationStep>[] = VACCINATION_STEPS.map((name) => ({
    name,
    label: LABELS[name],
    done: done[name],
  }))

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card rounded-2xl px-4 py-3 md:px-5">
        <Stepper
          label="Etapas da vacinação"
          steps={steps}
          current={step}
          onStepChange={onStepChange}
        />
      </div>

      {step === 'vitals' && (
        <VitalsStep
          visit={visit}
          patient={patient}
          onStepChange={onStepChange}
        />
      )}
      {step === 'vaccines' && (
        <VaccinesStep
          visit={visit}
          patient={patient}
          vaccines={vaccines}
          onStepChange={onStepChange}
        />
      )}
      {step === 'files' && (
        <>
          <VisitAttachments visitId={visit.id} />
          <Footer
            onBack={() => onStepChange('vaccines')}
            next={
              <Button size="lg" onClick={() => onStepChange('review')}>
                {attachments.length > 0 ? 'Continuar' : 'Pular'}
                <ArrowRight />
              </Button>
            }
          />
        </>
      )}
      {step === 'review' && (
        <ReviewStep
          visit={visit}
          vaccines={vaccines.map(({ name }) => name)}
          attachments={attachments.length}
          onStepChange={onStepChange}
        />
      )}
    </div>
  )
}

const Footer = ({ onBack, next }: { onBack: () => void; next: ReactNode }) => (
  <div className="flex items-center gap-3">
    <Button type="button" variant="ghost" size="lg" onClick={onBack}>
      <ArrowLeft />
      Voltar
    </Button>
    <div className="ml-auto">{next}</div>
  </div>
)

type StepProps = Pick<VaccinationStepsProps, 'visit' | 'onStepChange'>

// Etapa 1: os sinais vitais já foram salvos na criação. Aqui o vet corrige.
const VitalsStep = ({
  visit,
  patient,
  onStepChange,
}: StepProps & Pick<VaccinationStepsProps, 'patient'>) => {
  const navigate = useNavigate()
  const updateVisit = useUpdateVisit(visit.id)
  return (
    <VisitForm
      visit={visit}
      birthDate={patient.birthDate}
      scale={patient.scale}
      submitLabel="Salvar e continuar"
      isPending={updateVisit.isPending}
      error={updateVisit.error}
      onCancel={() =>
        navigate({ to: '/visits/$visitId', params: { visitId: visit.id } })
      }
      onSubmit={(input) =>
        updateVisit.mutate(input, {
          onSuccess: () => onStepChange('vaccines'),
        })
      }
    />
  )
}

// Etapa 2: o form da vacina direto na página. Sem vacina, não continua.
const VaccinesStep = ({
  visit,
  patient,
  vaccines,
  onStepChange,
}: StepProps &
  Pick<VaccinationStepsProps, 'patient'> & { vaccines: Vaccine[] }) => {
  const count = vaccines.length
  // Cada vacina salva monta o form de novo, limpo para a próxima
  const [formKey, setFormKey] = useState(0)
  const [adding, setAdding] = useState(false)
  const showForm = count === 0 || adding
  const visitDate = new Date(visit.visitedAt).toLocaleDateString('sv-SE')

  return (
    <>
      {count > 0 && (
        <VaccineList
          vaccines={vaccines}
          patientId={visit.patientId}
          birthDate={patient.birthDate}
          visitId={visit.id}
          visitDate={visitDate}
          title="Vacinas aplicadas"
          emptyText=""
          canAdd={false}
          canDelete={!visit.finishedAt}
        />
      )}

      {showForm ? (
        <section className="bg-card shadow-card rounded-2xl p-5 md:p-6">
          <h2 className="mb-1 text-base font-bold">
            {count === 0 ? 'Qual vacina foi aplicada?' : 'Outra vacina'}
          </h2>
          <p className="text-muted-foreground mb-5 text-[13px]">
            A vacina fica neste atendimento e na carteira do paciente.
          </p>
          <VaccineForm
            key={formKey}
            inline
            patientId={visit.patientId}
            birthDate={patient.birthDate}
            visitId={visit.id}
            defaultDate={visitDate}
            onDone={() => {
              setFormKey((key) => key + 1)
              setAdding(false)
            }}
            onCancel={count > 0 ? () => setAdding(false) : undefined}
          />
        </section>
      ) : (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => setAdding(true)}
        >
          <Plus />
          Adicionar outra vacina
        </Button>
      )}

      <Footer
        onBack={() => onStepChange('vitals')}
        next={
          <div className="flex flex-col items-end gap-1.5">
            <Button
              size="lg"
              disabled={count === 0}
              onClick={() => onStepChange('files')}
            >
              Continuar
              <ArrowRight />
            </Button>
            {count === 0 && (
              <p className="text-muted-foreground text-xs">
                Adicione pelo menos 1 vacina.
              </p>
            )}
          </div>
        }
      />
    </>
  )
}

// Etapa 4: o resumo e o botão de finalizar
const ReviewStep = ({
  visit,
  vaccines,
  attachments,
  onStepChange,
}: StepProps & { vaccines: string[]; attachments: number }) => {
  const navigate = useNavigate()
  const finish = useFinishVisit(visit.id)
  const signs = VITAL_SIGNS.filter(
    ({ name }) => visit.vitalSigns[name] != null,
  ).map(
    ({ name, label, unit }) =>
      `${label} ${formatNumber(visit.vitalSigns[name] as number)} ${unit}`,
  )
  const rows: { step: VaccinationStep; label: string; value: string }[] = [
    {
      step: 'vitals',
      label: 'Sinais vitais',
      value: signs.join(', ') || 'Nenhum medido',
    },
    { step: 'vaccines', label: 'Vacinas', value: vaccines.join(', ') },
    {
      step: 'files',
      label: 'Fotos e anexos',
      value:
        attachments === 0
          ? 'Nenhum'
          : `${attachments} ${attachments === 1 ? 'arquivo' : 'arquivos'}`,
    },
  ]

  return (
    <>
      <section className="bg-card shadow-card rounded-2xl">
        <h2 className="px-5 pt-5 text-base font-bold md:px-6 md:pt-6">
          Confira antes de finalizar
        </h2>
        <dl className="mt-2 divide-y">
          {rows.map(({ step, label, value }) => (
            <div
              key={step}
              className="flex items-start gap-4 px-5 py-4 md:px-6"
            >
              <div className="min-w-0 flex-1">
                <dt className="text-muted-foreground text-xs">{label}</dt>
                <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStepChange(step)}
              >
                Alterar
              </Button>
            </div>
          ))}
        </dl>
      </section>

      {finish.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {finish.error.message}
        </p>
      )}

      <Footer
        onBack={() => onStepChange('files')}
        next={
          visit.finishedAt ? (
            <Button
              size="lg"
              onClick={() =>
                navigate({
                  to: '/visits/$visitId',
                  params: { visitId: visit.id },
                })
              }
            >
              Ver atendimento
              <ArrowRight />
            </Button>
          ) : (
            <Button
              size="lg"
              disabled={finish.isPending}
              onClick={() =>
                finish.mutate(undefined, {
                  onSuccess: () => {
                    toast.success('Vacinação finalizada')
                    navigate({
                      to: '/visits/$visitId',
                      params: { visitId: visit.id },
                    })
                  },
                })
              }
            >
              {finish.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Check />
              )}
              Finalizar vacinação
            </Button>
          )
        }
      />
    </>
  )
}
