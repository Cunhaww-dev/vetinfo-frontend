import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { QuickActions } from '@/components/layout/quick-actions'
import { WelcomeBanner } from '@/components/layout/welcome-banner'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientsPreview } from '@/features/patients/components/patients-preview'
import { useCurrentUser } from '@/features/auth/hooks'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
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
  const patients = usePatients()
  const user = useCurrentUser()

  // O tutor do paciente, para o aviso de vacina no WhatsApp
  const contactFor = (patientId: string) => {
    const patient = patients.find(({ id }) => id === patientId)
    const guardian = guardians.find(({ id }) => id === patient?.guardianId)
    return guardian && { guardianName: guardian.name, phone: guardian.phone }
  }
  useBreadcrumb([{ label: 'Início' }])

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <WelcomeBanner />
      <QuickActions />
      <DueVaccines contactFor={contactFor} vetName={user.name} />
      <PatientsPreview guardians={guardians} />
    </div>
  )
}
