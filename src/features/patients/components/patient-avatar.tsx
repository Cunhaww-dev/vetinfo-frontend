import { SpeciesIcon } from '@/components/species-icon'
import { fileUrl } from '@/lib/api-client'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types/models'

interface PatientAvatarProps {
  patient: Pick<Patient, 'name' | 'photoUrl' | 'species'>
  // Tamanho da caixa (ex.: "size-11 rounded-xl") e do ícone sem foto
  className?: string
  iconClassName?: string
}

// A foto do paciente. Sem foto, o ícone da espécie no fundo verde.
export const PatientAvatar = ({
  patient,
  className,
  iconClassName = 'size-5',
}: PatientAvatarProps) => (
  <div
    className={cn(
      'bg-brand-100 text-brand-600 flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl',
      className,
    )}
  >
    {patient.photoUrl ? (
      <img
        src={fileUrl(patient.photoUrl)}
        alt={`Foto de ${patient.name}`}
        className="size-full object-cover"
      />
    ) : (
      <SpeciesIcon species={patient.species.name} className={iconClassName} />
    )}
  </div>
)
