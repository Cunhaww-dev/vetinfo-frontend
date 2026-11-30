import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientForm } from '@/features/patients/components/patient-form'
import {
  patientQuery,
  usePatient,
  useUpdatePatient,
} from '@/features/patients/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/patients/$patientId/edit')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(patientQuery(params.patientId)),
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(guardiansQuery),
    ]),
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Editar ${loaderData[0].name}` : 'Editar paciente'),
  component: EditPatientPage,
})

function EditPatientPage() {
  const { patientId } = Route.useParams()
  const navigate = useNavigate()
  const patient = usePatient(patientId)
  const updatePatient = useUpdatePatient(patientId)
  const catalog = useCatalog()
  const guardians = useGuardians()
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name, to: '/patients/$patientId', params: { patientId } },
    { label: 'Editar' },
  ])

  const goToDetails = () =>
    navigate({ to: '/patients/$patientId', params: { patientId } })

  return (
    <div className="animate-fade-up mx-auto max-w-5xl">
      <PageHeader title="Editar paciente" />
      <PatientForm
        catalog={catalog}
        guardians={guardians}
        patient={patient}
        submitLabel="Salvar alterações"
        isPending={updatePatient.isPending}
        error={updatePatient.error}
        onCancel={goToDetails}
        onSubmit={(input) =>
          updatePatient.mutate(input, {
            onSuccess: () => {
              toast.success('Alterações salvas')
              goToDetails()
            },
          })
        }
      />
    </div>
  )
}
