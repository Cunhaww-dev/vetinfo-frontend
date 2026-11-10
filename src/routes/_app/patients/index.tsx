import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { catalogQuery } from '@/features/catalog/hooks'
import { guardiansQuery } from '@/features/guardians/hooks'
import { PatientList } from '@/features/patients/components/patient-list'
import { patientsQuery } from '@/features/patients/hooks'

export const Route = createFileRoute('/_app/patients/')({
  // O card mostra a raça e o tutor. Por isso a tela espera as 3 buscas.
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(patientsQuery),
      queryClient.ensureQueryData(catalogQuery),
      queryClient.ensureQueryData(guardiansQuery),
    ]),
  component: PatientsPage,
})

function PatientsPage() {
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
      <PatientList />
    </div>
  )
}
