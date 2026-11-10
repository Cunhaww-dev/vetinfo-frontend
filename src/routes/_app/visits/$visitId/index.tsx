import { createFileRoute } from '@tanstack/react-router'
import { formatDate } from '@/lib/format'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitDetails } from '@/features/visits/components/visit-details'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/$visitId/')({
  // O paciente só é conhecido depois que o atendimento chega
  loader: async ({ context: { queryClient }, params }) => {
    const visit = await queryClient.fetchQuery(visitQuery(params.visitId))
    // O paciente volta para o título da aba
    return queryClient.fetchQuery(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Atendimento de ${loaderData.name}` : 'Atendimento'),
  component: VisitPage,
})

function VisitPage() {
  const { visitId } = Route.useParams()
  const visit = useVisit(visitId)
  const { patientId } = visit
  const patient = usePatient(patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name, to: '/patients/$patientId', params: { patientId } },
    { label: `Atendimento de ${formatDate(visit.visitedAt)}` },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-4xl">
      <VisitDetails visitId={visitId} patientName={patient.name} />
    </div>
  )
}
