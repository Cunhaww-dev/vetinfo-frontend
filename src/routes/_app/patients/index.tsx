import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { CodeEntryDialog } from '@/features/invites/components/code-entry-dialog'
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
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(guardiansQuery),
    ]),
  head: () => pageTitle('Pacientes'),
  component: PatientsPage,
})

function PatientsPage() {
  const catalog = useCatalog()
  const guardians = useGuardians()
  useBreadcrumb([{ label: 'Pacientes' }])

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Pacientes"
        description="Os animais que você atende."
        action={
          <div className="flex flex-wrap gap-2">
            <CodeEntryDialog />
            <Button asChild>
              <Link to="/patients/new">
                <Plus />
                Novo paciente
              </Link>
            </Button>
          </div>
        }
      />
      <PatientList catalog={catalog} guardians={guardians} />
    </div>
  )
}
