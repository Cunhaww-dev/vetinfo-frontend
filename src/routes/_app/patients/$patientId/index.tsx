import { createFileRoute } from '@tanstack/react-router'
import { BackLink } from '@/components/back-link'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientDetails } from '@/features/patients/components/patient-details'
import { patientQuery } from '@/features/patients/hooks'
import { VisitHistory } from '@/features/visits/components/visit-history'
import { patientVisitsQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/patients/$patientId/')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.ensureQueryData(patientQuery(params.patientId)),
      queryClient.ensureQueryData(catalogQuery),
      queryClient.ensureQueryData(guardiansQuery),
      queryClient.ensureQueryData(patientVisitsQuery(params.patientId)),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Paciente'),
  component: PatientPage,
})

function PatientPage() {
  const { patientId } = Route.useParams()
  const catalog = useCatalog()
  const guardians = useGuardians()

  return (
    <div className="animate-fade-up">
      <BackLink to="/patients">Pacientes</BackLink>
      <PatientDetails
        patientId={patientId}
        catalog={catalog}
        guardians={guardians}
      />
      <VisitHistory patientId={patientId} />
    </div>
  )
}
