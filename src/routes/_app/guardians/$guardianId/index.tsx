import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { GuardianDetails } from '@/features/guardians/components/guardian-details'
import { guardianQuery, useGuardian } from '@/features/guardians/hooks'
import { GuardianPatients } from '@/features/patients/components/guardian-patients'
import { guardianPatientsQuery } from '@/features/patients/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/guardians/$guardianId/')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(guardianQuery(params.guardianId)),
      queryClient.fetchQuery(guardianPatientsQuery(params.guardianId)),
      queryClient.fetchQuery(catalogQuery),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Tutor'),
  component: GuardianPage,
})

// A rota junta as 2 features: o tutor e os pacientes dele
function GuardianPage() {
  const { guardianId } = Route.useParams()
  const catalog = useCatalog()
  const guardian = useGuardian(guardianId)
  useBreadcrumb([
    { label: 'Tutores', to: '/guardians' },
    { label: guardian.name },
  ])

  return (
    <div className="animate-fade-up">
      <GuardianDetails guardianId={guardianId} />
      <GuardianPatients guardianId={guardianId} catalog={catalog} />
    </div>
  )
}
