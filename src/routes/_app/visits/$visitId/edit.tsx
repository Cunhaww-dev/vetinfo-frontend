import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitForm } from '@/features/visits/components/visit-form'
import { useUpdateVisit, useVisit, visitQuery } from '@/features/visits/hooks'
import { formatDate } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/$visitId/edit')({
  loader: async ({ context: { queryClient }, params }) => {
    const visit = await queryClient.fetchQuery(visitQuery(params.visitId))
    // Finalizado não muda mais: o link antigo volta para o atendimento
    if (visit.finishedAt)
      throw redirect({
        to: '/visits/$visitId',
        params: { visitId: params.visitId },
      })
    // O paciente volta para o título da aba
    return queryClient.fetchQuery(patientQuery(visit.patientId))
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
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    {
      label: patient.name,
      to: '/patients/$patientId',
      params: { patientId: patient.id },
    },
    {
      label: `Atendimento de ${formatDate(visit.visitedAt)}`,
      to: '/visits/$visitId',
      params: { visitId },
    },
    { label: 'Editar' },
  ])

  const goToDetails = () =>
    navigate({ to: '/visits/$visitId', params: { visitId } })

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title={
          visit.type === 'vaccination' ? 'Editar vacinação' : 'Editar consulta'
        }
        description={`${patient.name}. O tipo não muda depois de salvo.`}
      />
      <VisitForm
        birthDate={patient.birthDate}
        scale={patient.species.bodyConditionScale}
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
