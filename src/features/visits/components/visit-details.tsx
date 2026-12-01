import { cn } from '@/lib/utils'
import { Hint } from '@/components/hint'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowRight,
  Check,
  CircleCheck,
  GraduationCap,
  Loader2,
  Pencil,
  Stethoscope,
  Syringe,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { OpenVisitBadge } from '@/components/open-visit-badge'
import { StudentVisitBadge } from '@/components/student-badge'
import { Button } from '@/components/ui/button'
import {
  bodyConditionLabel,
  bodyConditionTone,
  formatScore,
  scaleMax,
} from '@/lib/body-condition'
import { formatDateTime, formatNumber } from '@/lib/format'
import { useDeleteVisit, useFinishVisit, useVisit } from '../hooks'
import { firstEmptyStep, SOAP_FIELDS } from '../soap'
import { VITAL_SIGNS } from '../vital-signs'

interface VisitDetailsProps {
  visitId: string
  patientName: string
}

export const VisitDetails = ({ visitId, patientName }: VisitDetailsProps) => {
  const visit = useVisit(visitId)
  const navigate = useNavigate()
  const deleteVisit = useDeleteVisit()
  const finish = useFinishVisit(visitId)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const score = visit.vitalSigns.bodyConditionScore
  // O escore sempre vem com a escala dele. O '1-9' só cobre um dado antigo.
  const scale = visit.vitalSigns.bodyConditionScale ?? '1-9'
  const isVaccination = visit.type === 'vaccination'
  const TypeIcon = isVaccination ? Syringe : Stethoscope
  const isStudent = visit.authorType === 'student'

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card flex flex-wrap items-center gap-4 rounded-2xl p-5 md:p-6">
        <div
          className={cn(
            'flex size-14 shrink-0 items-center justify-center rounded-xl',
            isStudent
              ? 'bg-warning-light text-warning-dark'
              : 'bg-brand-100 text-brand-600',
          )}
        >
          <TypeIcon className="size-7" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {isVaccination ? 'Vacinação' : 'Consulta'} de {patientName}
            {!visit.finishedAt && <OpenVisitBadge />}
            {visit.authorType === 'student' && <StudentVisitBadge />}
          </p>
          <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">
            {formatDateTime(visit.visitedAt)}
          </h1>
        </div>
        {/* No celular, os botões ganham uma linha só deles e o título não é cortado */}
        <div className="flex w-full justify-end gap-2 sm:w-auto">
          <Hint label="Apagar atendimento">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Apagar o atendimento"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
            </Button>
          </Hint>
          <Button variant="outline" asChild>
            <Link to="/visits/$visitId/edit" params={{ visitId }}>
              <Pencil />
              Editar
            </Link>
          </Button>
        </div>
      </div>

      {/* Feito por estudante: o aviso fica no topo, para ninguém confundir com o atendimento de um vet */}
      {isStudent && (
        <div className="border-warning/60 bg-warning-light/60 text-warning-dark flex items-start gap-3 rounded-2xl border border-dashed p-4">
          <GraduationCap className="mt-0.5 size-5 shrink-0" />
          <div className="text-sm">
            <p className="font-bold">Atendimento feito por estudante</p>
            <p className="mt-0.5">
              Foi registrado antes da ativação do CRMV. É um registro de estudo
              e não vale como atendimento de um médico-veterinário.
            </p>
          </div>
        </div>
      )}

      {/* Em andamento: o caminho para continuar ou finalizar fica no topo */}
      {visit.finishedAt ? (
        <p className="text-muted-foreground -mt-2 flex items-center gap-1.5 px-1 text-[13px]">
          <CircleCheck className="text-brand-500 size-4" />
          Finalizado em {formatDateTime(visit.finishedAt)}
        </p>
      ) : (
        <div className="border-warning bg-warning-light/50 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-bold">Atendimento em andamento</p>
            <p className="text-muted-foreground text-[13px]">
              {isVaccination
                ? 'Continue as etapas da vacinação para finalizar.'
                : 'Continue o SOAP de onde parou, ou finalize se já terminou.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isVaccination ? (
              // A vacinação só finaliza na revisão, depois de ter 1 vacina
              <Button asChild>
                <Link
                  to="/visits/$visitId/vaccination"
                  params={{ visitId }}
                  search={{ step: 'vaccines' }}
                >
                  Continuar vacinação
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  disabled={finish.isPending}
                  onClick={() =>
                    finish.mutate(undefined, {
                      onSuccess: () => toast.success('Atendimento finalizado'),
                    })
                  }
                >
                  {finish.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Check />
                  )}
                  Finalizar
                </Button>
                <Button asChild>
                  <Link
                    to="/visits/$visitId/soap"
                    params={{ visitId }}
                    search={{ step: firstEmptyStep(visit.soap) }}
                  >
                    Continuar atendimento
                    <ArrowRight />
                  </Link>
                </Button>
              </>
            )}
          </div>
          {finish.error && (
            <p className="text-error w-full text-[13px]" role="alert">
              {finish.error.message}
            </p>
          )}
        </div>
      )}

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Apagar o atendimento?"
        description="Ele some da ficha, com as medicações, vacinas e anexos dele. Os dados ficam guardados no banco, mas você não consegue desfazer pela tela."
        isPending={deleteVisit.isPending}
        error={deleteVisit.error}
        onConfirm={() =>
          deleteVisit.mutate(visitId, {
            onSuccess: () => {
              toast.success('Atendimento apagado')
              navigate({
                to: '/patients/$patientId',
                params: { patientId: visit.patientId },
                replace: true,
              })
            },
          })
        }
      />

      <section className="bg-card shadow-card rounded-2xl p-5 md:p-6">
        <h2 className="mb-4 text-base font-bold">Sinais vitais</h2>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {VITAL_SIGNS.map(({ name, label, unit }) => {
            const value = visit.vitalSigns[name]
            return (
              <div key={name} className="bg-muted rounded-xl px-4 py-3">
                <dt className="text-muted-foreground text-xs">{label}</dt>
                <dd className="mt-1">
                  {value == null ? (
                    <span className="text-muted-foreground">Não medido</span>
                  ) : (
                    <>
                      <span className="text-xl font-extrabold">
                        {formatNumber(value)}
                      </span>{' '}
                      <span className="text-muted-foreground text-sm">
                        {unit}
                      </span>
                    </>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
        <div className="bg-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-4 py-3">
          <span className="text-muted-foreground text-xs">Escore corporal</span>
          {score == null ? (
            <span className="text-muted-foreground">Não avaliado</span>
          ) : (
            <>
              <span className="text-xl font-extrabold">
                {formatScore(score)}
                <span className="text-muted-foreground text-sm font-normal">
                  {' '}
                  de {scaleMax(scale)}
                </span>
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${bodyConditionTone(score, scale)}`}
              >
                {bodyConditionLabel(score, scale)}
              </span>
            </>
          )}
        </div>
      </section>

      {/* A vacinação não tem SOAP: o que o vet anota fica em cada vacina */}
      {!isVaccination && (
        <section className="bg-card shadow-card rounded-2xl p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold">SOAP</h2>
            <Button variant="outline" size="sm" asChild>
              <Link
                to="/visits/$visitId/soap"
                params={{ visitId }}
                search={{ step: 'subjective' }}
              >
                <Pencil />
                Editar SOAP
              </Link>
            </Button>
          </div>
          <div className="flex flex-col gap-5">
            {SOAP_FIELDS.map(({ name, letter, label }) => {
              const text = visit.soap[name]
              return (
                <div key={name} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-brand-100 text-brand-600 flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold"
                  >
                    {letter}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-muted-foreground text-xs">{label}</h3>
                    {text ? (
                      <p className="mt-0.5 break-words whitespace-pre-wrap">
                        {text}
                      </p>
                    ) : (
                      <p className="text-muted-foreground mt-0.5">
                        Não preenchido
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
