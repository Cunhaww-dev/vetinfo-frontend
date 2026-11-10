import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { QuickActions } from '@/components/layout/quick-actions'
import { WelcomeBanner } from '@/components/layout/welcome-banner'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientsPreview } from '@/features/patients/components/patients-preview'
import { patientsQuery } from '@/features/patients/hooks'

export const Route = createFileRoute('/_app/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(guardiansQuery),
    ]),
  component: HomePage,
})

function HomePage() {
  const catalog = useCatalog()
  const guardians = useGuardians()
  useBreadcrumb([{ label: 'Início' }])

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <WelcomeBanner />
      <QuickActions />
      <PatientsPreview catalog={catalog} guardians={guardians} />
    </div>
  )
}
