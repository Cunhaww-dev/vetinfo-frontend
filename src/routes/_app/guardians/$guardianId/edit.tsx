import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import type { AddressInput } from '@/features/guardians/api'
import { GuardianForm } from '@/features/guardians/components/guardian-form'
import {
  guardianQuery,
  useGuardian,
  useUpdateGuardian,
} from '@/features/guardians/hooks'
import type { Address } from '@/types/models'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/guardians/$guardianId/edit')({
  loader: ({ context, params }) =>
    context.queryClient.fetchQuery(guardianQuery(params.guardianId)),
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Editar ${loaderData.name}` : 'Editar tutor'),
  component: EditGuardianPage,
})

// Cada troca de endereço vira histórico no banco. Por isso o PUT
// só acontece quando algum campo do endereço mudou de verdade.
const sameAddress = (current: Address | null, next: AddressInput) =>
  !!current &&
  (Object.keys(next) as (keyof AddressInput)[]).every(
    (field) => current[field] === next[field],
  )

function EditGuardianPage() {
  const { guardianId } = Route.useParams()
  const navigate = useNavigate()
  const guardian = useGuardian(guardianId)
  const updateGuardian = useUpdateGuardian(guardianId)
  useBreadcrumb([
    { label: 'Tutores', to: '/guardians' },
    {
      label: guardian.name,
      to: '/guardians/$guardianId',
      params: { guardianId },
    },
    { label: 'Editar' },
  ])

  const goToDetails = () =>
    navigate({ to: '/guardians/$guardianId', params: { guardianId } })

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader title="Editar tutor" />
      <GuardianForm
        guardian={guardian}
        submitLabel="Salvar alterações"
        isPending={updateGuardian.isPending}
        error={updateGuardian.error}
        onCancel={goToDetails}
        onSubmit={({ contact, address }) =>
          updateGuardian.mutate(
            {
              contact,
              address:
                address && !sameAddress(guardian.address, address)
                  ? address
                  : null,
            },
            {
              onSuccess: () => {
                toast.success('Alterações salvas')
                goToDetails()
              },
            },
          )
        }
      />
    </div>
  )
}
