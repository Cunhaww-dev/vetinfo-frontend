import { formatAge } from '@/lib/format'
import type { Patient } from '@/types/models'
import { PatientActions } from './patient-actions'
import { PatientAvatar } from './patient-avatar'

interface PatientRowProps {
  patient: Patient
  // undefined = não mostra o tutor (a tela já é do tutor)
  guardianName?: string | null
}

// O paciente numa linha, para o celular: cabem uns 6 na tela, contra 1,5
// cards. Como no card, a ficha abre pelo menu (⋮), e não pelo toque na linha.
export const PatientRow = ({ patient, guardianName }: PatientRowProps) => (
  <li className="flex items-center gap-3 py-3 pr-1 pl-4">
    <PatientAvatar
      patient={patient}
      className="size-11 shrink-0 rounded-full"
      iconClassName="size-5"
    />
    <div className="min-w-0 flex-1">
      <p className="truncate font-bold">{patient.name}</p>
      <p className="text-muted-foreground truncate text-[13px]">
        {patient.breed.name}, {formatAge(patient.birthDate)}
        {guardianName !== undefined && <> · {guardianName ?? 'Sem tutor'}</>}
      </p>
    </div>
    <PatientActions patient={patient} className="text-muted-foreground" />
  </li>
)
