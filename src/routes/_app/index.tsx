import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { QuickActions } from '@/components/layout/quick-actions'
import { WelcomeBanner } from '@/components/layout/welcome-banner'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientsBySpecies } from '@/features/patients/components/patients-by-species'
import { PatientsPreview } from '@/features/patients/components/patients-preview'
import { useCurrentUser } from '@/features/auth/hooks'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
import { QuickVisitFab } from '@/features/visits/components/quick-visit-fab'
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

  // A espécie (ícone) e o tutor (aviso no WhatsApp) de cada paciente
  const patientInfo = (patientId: string) => {
    const patient = patients.find(({ id }) => id === patientId)
    if (!patient) return undefined
    const guardian = guardians.find(({ id }) => id === patient.guardianId)
    return {
      species: patient.species.name,
      contact: guardian && {
        guardianName: guardian.name,
        phone: guardian.phone,
      },
    }
  }
  useBreadcrumb([{ label: 'Início' }])

  return (
    // pb: o botão redondo não cobre o fim da página
    <div className="animate-fade-up flex flex-col gap-6 pb-16 md:pb-20">
      <WelcomeBanner />
      <QuickActions />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <DueVaccines patientInfo={patientInfo} vetName={user.name} />
        <PatientsBySpecies />
      </div>
      <PatientsPreview guardians={guardians} />
      <QuickVisitFab />
    </div>
  )
}
