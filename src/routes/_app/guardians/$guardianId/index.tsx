import { createFileRoute } from '@tanstack/react-router'
import { BackLink } from '@/components/back-link'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { GuardianDetails } from '@/features/guardians/components/guardian-details'
import { guardianQuery } from '@/features/guardians/hooks'
import { GuardianPatients } from '@/features/patients/components/guardian-patients'
import { guardianPatientsQuery } from '@/features/patients/hooks'

export const Route = createFileRoute('/_app/guardians/$guardianId/')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.ensureQueryData(guardianQuery(params.guardianId)),
      queryClient.ensureQueryData(guardianPatientsQuery(params.guardianId)),
      queryClient.ensureQueryData(catalogQuery),
    ]),
  component: GuardianPage,
})

// A rota junta as 2 features: o tutor e os pacientes dele
function GuardianPage() {
  const { guardianId } = Route.useParams()
  const catalog = useCatalog()

  return (
    <div className="animate-fade-up">
      <BackLink to="/guardians">Tutores</BackLink>
      <GuardianDetails guardianId={guardianId} />
      <GuardianPatients guardianId={guardianId} catalog={catalog} />
    </div>
  )
}
