import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitForm } from '@/features/visits/components/visit-form'
import {
  patientVisitsQuery,
  useCreateVisit,
  usePatientVisits,
} from '@/features/visits/hooks'
import { recentVitalSigns } from '@/features/visits/vital-signs'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/patients/$patientId/visits/new')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(patientQuery(params.patientId)),
      // O histórico dá o último valor de cada sinal, para o "Repetir"
      queryClient.fetchQuery(patientVisitsQuery(params.patientId)),
    ]),
  head: ({ loaderData }) =>
    pageTitle(
      loaderData
        ? `Novo atendimento de ${loaderData[0].name}`
        : 'Novo atendimento',
    ),
  component: NewVisitPage,
})

function NewVisitPage() {
  const { patientId } = Route.useParams()
  const navigate = useNavigate()
  const patient = usePatient(patientId)
  const latest = recentVitalSigns(usePatientVisits(patientId))
  const createVisit = useCreateVisit(patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name, to: '/patients/$patientId', params: { patientId } },
    { label: 'Novo atendimento' },
  ])

  const goToPatient = () =>
    navigate({ to: '/patients/$patientId', params: { patientId } })

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title="Novo atendimento"
        description={`${patient.name}. Preencha só o que você mediu ou observou.`}
      />
      <VisitForm
        birthDate={patient.birthDate}
        scale={patient.species.bodyConditionScale}
        latest={latest}
        submitLabel={(type) =>
          type === 'consultation' ? 'Salvar e continuar' : 'Registrar vacinação'
        }
        isPending={createVisit.isPending}
        error={createVisit.error}
        onCancel={goToPatient}
        onSubmit={(input) =>
          createVisit.mutate(input, {
            onSuccess: (visit) => {
              // A consulta segue para o SOAP, em etapas.
              // A vacinação vai para a ficha, onde as vacinas são registradas.
              if (visit.type === 'consultation') {
                toast.success('Consulta iniciada. Agora o O.')
                navigate({
                  to: '/visits/$visitId/soap',
                  params: { visitId: visit.id },
                  search: { step: 'objective' },
                })
                return
              }
              toast.success('Vacinação registrada. Agora registre as vacinas.')
              navigate({
                to: '/visits/$visitId',
                params: { visitId: visit.id },
              })
            },
          })
        }
      />
    </div>
  )
}
