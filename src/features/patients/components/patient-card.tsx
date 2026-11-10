import { Link } from '@tanstack/react-router'
import { Cake, User } from 'lucide-react'
import type { BreedInfo } from '@/features/catalog/hooks'
import { SpeciesIcon } from '@/features/catalog/components/species-icon'
import { formatAge } from '@/lib/format'
import type { Patient } from '@/types/models'
import { SEX_LABELS } from '../labels'

interface PatientCardProps {
  patient: Patient
  breedInfo?: BreedInfo
  // undefined = não mostra a linha do tutor (a tela já é do tutor)
  guardianName?: string | null
}

export const PatientCard = ({
  patient,
  breedInfo,
  guardianName,
}: PatientCardProps) => (
  <Link
    to="/patients/$patientId"
    params={{ patientId: patient.id }}
    className="bg-card shadow-card hover:shadow-hover focus-visible:ring-ring/50 flex gap-4 rounded-2xl p-5 transition-[box-shadow,translate] outline-none hover:-translate-y-0.5 focus-visible:ring-3"
  >
    <div className="bg-brand-100 text-brand-600 flex size-11 shrink-0 items-center justify-center rounded-xl">
      <SpeciesIcon species={breedInfo?.species.name ?? ''} className="size-5" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate font-bold">{patient.name}</p>
      <p className="text-muted-foreground truncate text-[13px]">
        {breedInfo
          ? `${breedInfo.species.name}, ${breedInfo.breed.name}`
          : 'Raça não encontrada'}
        {`, ${SEX_LABELS[patient.sex].toLowerCase()}`}
      </p>
      <ul className="text-muted-foreground mt-1.5 flex flex-col gap-1 text-[13px]">
        {patient.birthDate && (
          <li className="flex items-center gap-2">
            <Cake className="size-3.5 shrink-0" />
            {formatAge(patient.birthDate)}
          </li>
        )}
        {guardianName !== undefined && (
          <li className="flex items-center gap-2">
            <User className="size-3.5 shrink-0" />
            <span className="truncate">{guardianName ?? 'Sem tutor'}</span>
          </li>
        )}
      </ul>
    </div>
  </Link>
)
