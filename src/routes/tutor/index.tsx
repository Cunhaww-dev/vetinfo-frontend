import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { MyPetAvatar } from '@/features/my-pets/components/my-pet-avatar'
import { myPetsQuery, useMyPets } from '@/features/my-pets/hooks'
import { formatAge } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/tutor/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(myPetsQuery),
  head: () => pageTitle('Meus pets'),
  component: MyPetsPage,
})

function MyPetsPage() {
  const pets = useMyPets()

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Meus pets"
        description="O histórico de cada pet, de todos os veterinários."
        action={
          <Button asChild>
            <Link to="/tutor/pets/new">
              <Plus />
              Cadastrar pet
            </Link>
          </Button>
        }
      />
      {pets.length === 0 ? (
        <div className="bg-card shadow-card rounded-2xl p-6 text-center">
          <p className="font-bold">Você ainda não tem pet aqui</p>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            Cadastre o seu pet e mostre o QR code na clínica. Ou peça ao
            veterinário o convite do pet que ele já cadastrou.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pets.map((pet) => (
            <li key={pet.id}>
              <Link
                to="/tutor/pets/$petId"
                params={{ petId: pet.id }}
                className="bg-card shadow-card hover:ring-brand-200 flex items-center gap-4 rounded-2xl p-4 transition-shadow hover:ring-2"
              >
                <MyPetAvatar pet={pet} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{pet.name}</p>
                  <p className="text-muted-foreground truncate text-[13px]">
                    {pet.species.name}, {pet.breed.name} ·{' '}
                    {formatAge(pet.birthDate)}
                  </p>
                </div>
                <ChevronRight className="text-muted-foreground size-5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
