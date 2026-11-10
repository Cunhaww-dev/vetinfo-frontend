import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientList } from '@/features/patients/components/patient-list'
import { patientsQuery } from '@/features/patients/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/patients/')({
  // O card mostra a raça e o tutor. Por isso a tela espera as 3 buscas.
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(patientsQuery),
      queryClient.ensureQueryData(catalogQuery),
      queryClient.ensureQueryData(guardiansQuery),
    ]),
  head: () => pageTitle('Pacientes'),
  component: PatientsPage,
})

function PatientsPage() {
  const catalog = useCatalog()
  const guardians = useGuardians()

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Pacientes"
        description="Os animais que você atende."
        action={
          <Button asChild>
            <Link to="/patients/new">
              <Plus />
              Novo paciente
            </Link>
          </Button>
        }
      />
      <PatientList catalog={catalog} guardians={guardians} />
    </div>
  )
}
