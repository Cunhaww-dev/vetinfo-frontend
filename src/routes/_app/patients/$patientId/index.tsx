import { createFileRoute } from '@tanstack/react-router'
import { BackLink } from '@/components/back-link'
import { catalogQuery } from '@/features/catalog/hooks'
import { guardiansQuery } from '@/features/guardians/hooks'
import { PatientDetails } from '@/features/patients/components/patient-details'
import { patientQuery } from '@/features/patients/hooks'

export const Route = createFileRoute('/_app/patients/$patientId/')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.ensureQueryData(patientQuery(params.patientId)),
      queryClient.ensureQueryData(catalogQuery),
      queryClient.ensureQueryData(guardiansQuery),
    ]),
  component: PatientPage,
})

function PatientPage() {
  const { patientId } = Route.useParams()

  return (
    <div className="animate-fade-up">
      <BackLink to="/patients">Pacientes</BackLink>
      <PatientDetails patientId={patientId} />
    </div>
  )
}
