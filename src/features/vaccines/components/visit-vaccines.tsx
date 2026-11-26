import { useVisitVaccines } from '../hooks'
import { VaccineList } from './vaccine-list'

interface VisitVaccinesProps {
  visitId: string
  // ISO com hora. A vacina nova começa com a data do atendimento.
  visitedAt: string
  patientId: string
  birthDate: string
  finished: boolean
}

export const VisitVaccines = ({
  visitId,
  visitedAt,
  patientId,
  birthDate,
  finished,
}: VisitVaccinesProps) => (
  <VaccineList
    vaccines={useVisitVaccines(visitId)}
    patientId={patientId}
    birthDate={birthDate}
    visitId={visitId}
    visitDate={new Date(visitedAt).toLocaleDateString('sv-SE')}
    title="Vacinas aplicadas"
    emptyText="Nenhuma vacina aplicada neste atendimento."
    canDelete={!finished}
  />
)
