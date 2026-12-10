import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-header'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { MyPetForm } from '@/features/my-pets/components/my-pet-form'
import { useCreateMyPet } from '@/features/my-pets/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/tutor/pets/new')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(catalogQuery),
  head: () => pageTitle('Cadastrar pet'),
  component: NewPetPage,
})

function NewPetPage() {
  const catalog = useCatalog()
  const create = useCreateMyPet()
  const navigate = useNavigate()

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Cadastrar pet"
        description="O básico. O microchip e o resto o veterinário completa na clínica."
      />
      <MyPetForm
        catalog={catalog}
        isPending={create.isPending}
        error={create.error}
        onCancel={() => navigate({ to: '/tutor' })}
        onSubmit={(input, photo) =>
          create.mutate(
            { input, photo },
            {
              onSuccess: (pet) => {
                toast.success(`${pet.name} cadastrado`)
                navigate({
                  to: '/tutor/pets/$petId',
                  params: { petId: pet.id },
                  search: { tab: 'accesses' },
                })
              },
            },
          )
        }
      />
    </div>
  )
}
