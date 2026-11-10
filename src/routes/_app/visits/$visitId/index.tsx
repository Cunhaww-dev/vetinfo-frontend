import { createFileRoute } from '@tanstack/react-router'
import { BackLink } from '@/components/back-link'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitDetails } from '@/features/visits/components/visit-details'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/$visitId/')({
  // O paciente só é conhecido depois que o atendimento chega
  loader: async ({ context: { queryClient }, params }) => {
    const visit = await queryClient.ensureQueryData(visitQuery(params.visitId))
    // O paciente volta para o título da aba
    return queryClient.ensureQueryData(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Atendimento de ${loaderData.name}` : 'Atendimento'),
  component: VisitPage,
})

function VisitPage() {
  const { visitId } = Route.useParams()
  const { patientId } = useVisit(visitId)
  const patient = usePatient(patientId)

  return (
    <div className="animate-fade-up mx-auto max-w-4xl">
      <BackLink to="/patients/$patientId" params={{ patientId }}>
        {patient.name}
      </BackLink>
      <VisitDetails visitId={visitId} patientName={patient.name} />
    </div>
  )
}
