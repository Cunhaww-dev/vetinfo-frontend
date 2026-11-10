import { createFileRoute } from '@tanstack/react-router'
import { useCurrentUser } from '@/features/auth/hooks'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientDetails } from '@/features/patients/components/patient-details'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { useRememberPatient } from '@/features/patients/recent'
import { VisitHistory } from '@/features/visits/components/visit-history'
import { patientVisitsQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/patients/$patientId/')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(patientQuery(params.patientId)),
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(guardiansQuery),
      queryClient.fetchQuery(patientVisitsQuery(params.patientId)),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Paciente'),
  component: PatientPage,
})

function PatientPage() {
  const { patientId } = Route.useParams()
  const catalog = useCatalog()
  const guardians = useGuardians()
  const patient = usePatient(patientId)
  const user = useCurrentUser()
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name },
  ])
  // Abrir a ficha coloca o paciente em "Abertos há pouco", na sidebar
  useRememberPatient(user.id, {
    id: patient.id,
    name: patient.name,
    species: catalog.byBreedId.get(patient.breedId)?.species.name ?? '',
  })

  return (
    <div className="animate-fade-up">
      <PatientDetails
        patientId={patientId}
        catalog={catalog}
        guardians={guardians}
      />
      <VisitHistory patientId={patientId} />
    </div>
  )
}
