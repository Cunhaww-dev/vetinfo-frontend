import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { QuickActions } from '@/components/layout/quick-actions'
import { WelcomeBanner } from '@/components/layout/welcome-banner'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientsPreview } from '@/features/patients/components/patients-preview'
import { patientsQuery } from '@/features/patients/hooks'
import { DueVaccines } from '@/features/vaccines/components/due-vaccines'
import { dueVaccinesQuery } from '@/features/vaccines/hooks'

export const Route = createFileRoute('/_app/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(guardiansQuery),
      queryClient.fetchQuery(dueVaccinesQuery),
    ]),
  component: HomePage,
})

function HomePage() {
  const guardians = useGuardians()
  useBreadcrumb([{ label: 'Início' }])

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <WelcomeBanner />
      <QuickActions />
      <DueVaccines />
      <PatientsPreview guardians={guardians} />
    </div>
  )
}
