import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import {
  consentedPatientsQuery,
  useConsentedPatients,
} from '@/features/consents/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
import { ShareForm } from '@/features/shares/components/share-form'
import { useCreateShare } from '@/features/shares/hooks'
import { pageTitle } from '@/lib/page-title'

interface NewShareSearch {
  // /shares/new?patientId=... vem da ficha do paciente
  patientId?: string
}

export const Route = createFileRoute('/_app/shares/new')({
  validateSearch: (search): NewShareSearch => ({
    patientId:
      typeof search.patientId === 'string' ? search.patientId : undefined,
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(guardiansQuery),
      queryClient.fetchQuery(consentedPatientsQuery),
    ]),
  head: () => pageTitle('Novo código'),
  component: NewSharePage,
})

function NewSharePage() {
  const { patientId } = Route.useSearch()
  const navigate = useNavigate()
  const createShare = useCreateShare()
  const patients = usePatients()
  const guardians = useGuardians()
  const consentedIds = useConsentedPatients()
  useBreadcrumb([
    { label: 'Compartilhamentos', to: '/shares' },
    { label: 'Novo código' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title="Novo código"
        description="Quem recebe o código vê o prontuário, mas não muda nada."
      />
      <ShareForm
        patients={patients}
        guardians={guardians}
        consentedIds={consentedIds}
        patientId={patientId}
        isPending={createShare.isPending}
        error={createShare.error}
        // Quem veio da ficha volta para a ficha
        onCancel={() =>
          patientId
            ? navigate({ to: '/patients/$patientId', params: { patientId } })
            : navigate({ to: '/shares' })
        }
        onSubmit={(input) =>
          createShare.mutate(input, {
            onSuccess: (share) => {
              toast.success('Código criado')
              navigate({
                to: '/shares/$shareId',
                params: { shareId: share.id },
              })
            },
          })
        }
      />
    </div>
  )
}
