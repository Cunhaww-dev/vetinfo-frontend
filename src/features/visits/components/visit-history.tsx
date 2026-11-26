import { Link } from '@tanstack/react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { EmptyVisits } from '@/components/illustrations/empty-illustrations'
import { OpenVisitBadge } from '@/components/open-visit-badge'
import { StudentBadge } from '@/components/student-badge'
import { VaccinationBadge } from '@/components/vaccination-badge'
import { Button } from '@/components/ui/button'
import { formatScore, scaleMax } from '@/lib/body-condition'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { Visit } from '@/types/models'
import { usePatientVisits } from '../hooks'
import { VITAL_SIGNS } from '../vital-signs'

// O resumo mostra a conclusão. Sem ela, o que o tutor contou.
const summary = ({ soap }: Visit) =>
  soap.assessment ?? soap.subjective ?? soap.plan ?? soap.objective

interface VisitHistoryProps {
  patientId: string
}

// O histórico de atendimentos, na tela do paciente (do mais novo ao mais antigo)
export const VisitHistory = ({ patientId }: VisitHistoryProps) => {
  const visits = usePatientVisits(patientId)

  const newVisitButton = (
    <Button asChild>
      <Link to="/patients/$patientId/visits/new" params={{ patientId }}>
        <Plus />
        Novo atendimento
      </Link>
    </Button>
  )

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          Atendimentos
          {visits.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {visits.length}
            </span>
          )}
        </h2>
        {/* No celular, o botão flutuante da ficha já faz isso */}
        {visits.length > 0 && (
          <div className="hidden md:block">{newVisitButton}</div>
        )}
      </div>

      {visits.length === 0 ? (
        <div className="bg-card shadow-card rounded-2xl">
          <EmptyState
            illustration={<EmptyVisits />}
            title="Nenhum atendimento registrado"
            description="Registre a primeira consulta ou vacinação."
            action={newVisitButton}
          />
        </div>
      ) : (
        <ul className="bg-card shadow-card divide-y rounded-2xl">
          {visits.map((visit) => {
            const text = summary(visit)
            const vitals = VITAL_SIGNS.filter(
              ({ name }) => visit.vitalSigns[name] != null,
            )
            const score = visit.vitalSigns.bodyConditionScore
            return (
              <li key={visit.id}>
                <Link
                  to="/visits/$visitId"
                  params={{ visitId: visit.id }}
                  className="hover:bg-muted/60 active:bg-muted focus-visible:ring-ring/50 flex items-center gap-4 px-5 py-4 outline-none first:rounded-t-2xl last:rounded-b-2xl focus-visible:ring-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {formatDateTime(visit.visitedAt)}
                      {visit.type === 'vaccination' && <VaccinationBadge />}
                      {!visit.finishedAt && <OpenVisitBadge />}
                      {visit.authorType === 'student' && <StudentBadge />}
                    </p>
                    {text && (
                      <p className="text-muted-foreground mt-0.5 line-clamp-2 text-sm">
                        {text}
                      </p>
                    )}
                    {(vitals.length > 0 || score != null) && (
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {vitals.map(({ name, unit }) => (
                          <li
                            key={name}
                            className="bg-muted rounded-md px-2 py-0.5 text-xs font-semibold"
                          >
                            {formatNumber(visit.vitalSigns[name]!)} {unit}
                          </li>
                        ))}
                        {score != null && (
                          <li className="bg-muted rounded-md px-2 py-0.5 text-xs font-semibold">
                            ECC {formatScore(score)}/
                            {scaleMax(
                              visit.vitalSigns.bodyConditionScale ?? '1-9',
                            )}
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                  <ChevronRight className="text-muted-foreground size-4 shrink-0" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
