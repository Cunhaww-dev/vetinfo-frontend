import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { BackLink } from '@/components/back-link'
import { PageHeader } from '@/components/page-header'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitForm } from '@/features/visits/components/visit-form'
import { useUpdateVisit, useVisit, visitQuery } from '@/features/visits/hooks'
import { formatDateTime } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/$visitId/edit')({
  loader: async ({ context: { queryClient }, params }) => {
    const visit = await queryClient.ensureQueryData(visitQuery(params.visitId))
    // O paciente volta para o título da aba
    return queryClient.ensureQueryData(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(
      loaderData ? `Editar atendimento de ${loaderData.name}` : 'Atendimento',
    ),
  component: EditVisitPage,
})

function EditVisitPage() {
  const { visitId } = Route.useParams()
  const navigate = useNavigate()
  const visit = useVisit(visitId)
  const patient = usePatient(visit.patientId)
  const updateVisit = useUpdateVisit(visitId)

  const goToDetails = () =>
    navigate({ to: '/visits/$visitId', params: { visitId } })

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <BackLink to="/visits/$visitId" params={{ visitId }}>
        Atendimento de {formatDateTime(visit.visitedAt)}
      </BackLink>
      <PageHeader title="Editar atendimento" description={patient.name} />
      <VisitForm
        visit={visit}
        submitLabel="Salvar alterações"
        isPending={updateVisit.isPending}
        error={updateVisit.error}
        onCancel={goToDetails}
        onSubmit={(input) =>
          updateVisit.mutate(input, {
            onSuccess: () => {
              toast.success('Alterações salvas')
              goToDetails()
            },
          })
        }
      />
    </div>
  )
}
