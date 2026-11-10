import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { GuardianForm } from '@/features/guardians/components/guardian-form'
import { useCreateGuardian } from '@/features/guardians/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/guardians/new')({
  head: () => pageTitle('Novo tutor'),
  component: NewGuardianPage,
})

function NewGuardianPage() {
  const navigate = useNavigate()
  const createGuardian = useCreateGuardian()
  useBreadcrumb([
    { label: 'Tutores', to: '/guardians' },
    { label: 'Novo tutor' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title="Novo tutor"
        description="Os campos com * são obrigatórios. CPF e endereço podem ficar para depois."
      />
      <GuardianForm
        submitLabel="Cadastrar tutor"
        isPending={createGuardian.isPending}
        error={createGuardian.error}
        onCancel={() => navigate({ to: '/guardians' })}
        onSubmit={({ contact, address }) =>
          createGuardian.mutate(
            { ...contact, address },
            {
              onSuccess: (guardian) => {
                toast.success('Tutor cadastrado')
                navigate({
                  to: '/guardians/$guardianId',
                  params: { guardianId: guardian.id },
                })
              },
            },
          )
        }
      />
    </div>
  )
}
