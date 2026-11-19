import { usePatientVaccines } from '../hooks'
import { VaccineList } from './vaccine-list'

interface PatientVaccinesProps {
  patientId: string
  birthDate: string
}

// A carteira de vacinas na ficha do paciente
export const PatientVaccines = ({
  patientId,
  birthDate,
}: PatientVaccinesProps) => (
  <VaccineList
    vaccines={usePatientVaccines(patientId)}
    patientId={patientId}
    birthDate={birthDate}
    title="Carteira de vacinas"
    emptyText="Nenhuma vacina registrada. Registre aqui as vacinas antigas, de antes do VetInfo."
  />
)
