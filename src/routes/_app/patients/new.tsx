import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientForm } from '@/features/patients/components/patient-form'
import { useCreatePatient } from '@/features/patients/hooks'
import { pageTitle } from '@/lib/page-title'

interface NewPatientSearch {
  // /patients/new?guardianId=... vem da tela do tutor
  guardianId?: string
}

export const Route = createFileRoute('/_app/patients/new')({
  validateSearch: (search): NewPatientSearch => ({
    guardianId:
      typeof search.guardianId === 'string' ? search.guardianId : undefined,
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(guardiansQuery),
    ]),
  head: () => pageTitle('Novo paciente'),
  component: NewPatientPage,
})

function NewPatientPage() {
  const { guardianId } = Route.useSearch()
  const navigate = useNavigate()
  const createPatient = useCreatePatient()
  const catalog = useCatalog()
  const guardians = useGuardians()
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: 'Novo paciente' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-5xl">
      <PageHeader
        title="Novo paciente"
        description="Os campos com * são obrigatórios. O resto pode ficar para depois."
      />
      <PatientForm
        catalog={catalog}
        guardians={guardians}
        defaultGuardianId={guardianId}
        submitLabel="Cadastrar paciente"
        isPending={createPatient.isPending}
        error={createPatient.error}
        // Quem veio do tutor volta para o tutor
        onCancel={() =>
          guardianId
            ? navigate({ to: '/guardians/$guardianId', params: { guardianId } })
            : navigate({ to: '/patients' })
        }
        onSubmit={(input, photo) =>
          createPatient.mutate(
            { input, photo },
            {
              onSuccess: (patient) => {
                toast.success('Paciente cadastrado')
                navigate({
                  to: '/patients/$patientId',
                  params: { patientId: patient.id },
                })
              },
            },
          )
        }
      />
    </div>
  )
}
