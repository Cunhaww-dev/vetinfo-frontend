import { SpeciesIcon } from '@/components/species-icon'
import { fileUrl } from '@/lib/api-client'
import { cn } from '@/lib/utils'
import type { MyPet } from '@/types/models'

// A foto do pet. Sem foto, o ícone da espécie no fundo verde.
export const MyPetAvatar = ({
  pet,
  className,
}: {
  pet: Pick<MyPet, 'name' | 'photoUrl' | 'species'>
  className?: string
}) => (
  <div
    className={cn(
      'bg-brand-100 text-brand-600 flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl',
      className,
    )}
  >
    {pet.photoUrl ? (
      <img
        src={fileUrl(pet.photoUrl)}
        alt={`Foto de ${pet.name}`}
        className="size-full object-cover"
      />
    ) : (
      <SpeciesIcon species={pet.species.name} className="size-1/2" />
    )}
  </div>
)
