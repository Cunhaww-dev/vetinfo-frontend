import { cn } from '@/lib/utils'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  GraduationCap,
  Lock,
  Pencil,
  Stethoscope,
  Syringe,
} from 'lucide-react'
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
import { useIsMine } from '@/features/auth/hooks'
import { formatCrmv } from '@/features/auth/crmv'
import { useVisit } from '../hooks'
import { firstEmptyStep, SOAP_FIELDS } from '../soap'
import { VITAL_SIGNS } from '../vital-signs'

interface VisitDetailsProps {
  visitId: string
  patientName: string
}

export const VisitDetails = ({ visitId, patientName }: VisitDetailsProps) => {
  const visit = useVisit(visitId)
  const score = visit.vitalSigns.bodyConditionScore
  // O escore sempre vem com a escala dele. O '1-9' só cobre um dado antigo.
  const scale = visit.vitalSigns.bodyConditionScale ?? '1-9'
  const isVaccination = visit.type === 'vaccination'
  const TypeIcon = isVaccination ? Syringe : Stethoscope
  const isStudent = visit.authorType === 'student'
  const isMine = useIsMine()(visit.userId)
  // Só o autor mexe no atendimento em andamento
  const canEdit = !visit.finishedAt && isMine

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
          {visit.author && (
            <p className="text-muted-foreground mt-0.5 text-[13px]">
              Por {isMine ? 'você' : visit.author.name}
              {visit.author.crmv && ` · ${formatCrmv(visit.author.crmv)}`}
            </p>
          )}
        </div>
        {/* Finalizado não muda mais: o botão de editar só aparece em andamento.
            No celular, o botão ganha uma linha só dele e o título não é cortado. */}
        {canEdit && (
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <Button variant="outline" asChild>
              <Link to="/visits/$visitId/edit" params={{ visitId }}>
                <Pencil />
                Editar
              </Link>
            </Button>
          </div>
        )}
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
      {!isMine && (
        <p className="text-muted-foreground -mt-2 flex items-center gap-1.5 px-1 text-[13px]">
          <Lock className="text-brand-500 size-4" />
          Atendimento de outro veterinário. Você lê, mas só o autor muda.
        </p>
      )}

      {!isMine ? null : visit.finishedAt ? (
        <p className="text-muted-foreground -mt-2 flex items-center gap-1.5 px-1 text-[13px]">
          <Lock className="text-brand-500 size-4" />
          Finalizado em {formatDateTime(visit.finishedAt)}. O atendimento está
          fechado e não pode mais ser editado.
        </p>
      ) : (
        <div className="border-warning bg-warning-light/50 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed px-5 py-4">
          <div className="min-w-0 flex-1 basis-60">
            <p className="font-bold">Atendimento em andamento</p>
            <p className="text-muted-foreground text-[13px]">
              {isVaccination
                ? 'Continue as etapas da vacinação para finalizar.'
                : 'Continue o SOAP de onde parou. Quando terminar tudo, finalize no fim da página.'}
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
            )}
          </div>
        </div>
      )}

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
            {canEdit && (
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
            )}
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
