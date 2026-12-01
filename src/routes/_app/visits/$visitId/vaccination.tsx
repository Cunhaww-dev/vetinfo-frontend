import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import {
  attachmentTypesQuery,
  visitAttachmentsQuery,
} from '@/features/attachments/hooks'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { visitVaccinesQuery } from '@/features/vaccines/hooks'
import {
  VACCINATION_STEPS,
  VaccinationSteps,
  type VaccinationStep,
} from '@/features/visits/components/vaccination-steps'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { formatDate } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

const isStep = (value: unknown): value is VaccinationStep =>
  VACCINATION_STEPS.includes(value as VaccinationStep)

// /visits/:id/vaccination?step=vaccines. A etapa fica na URL, como no SOAP:
// o voltar do navegador volta uma etapa.
export const Route = createFileRoute('/_app/visits/$visitId/vaccination')({
  validateSearch: (search): { step: VaccinationStep } => ({
    step: isStep(search.step) ? search.step : 'vaccines',
  }),
  loader: async ({ context: { queryClient }, params }) => {
    const [visit] = await Promise.all([
      queryClient.fetchQuery(visitQuery(params.visitId)),
      queryClient.fetchQuery(visitVaccinesQuery(params.visitId)),
      queryClient.fetchQuery(visitAttachmentsQuery(params.visitId)),
      queryClient.fetchQuery(attachmentTypesQuery),
    ])
    // A consulta segue pelo SOAP, e a vacinação finalizada não muda mais
    if (visit.type !== 'vaccination' || visit.finishedAt)
      throw redirect({
        to: '/visits/$visitId',
        params: { visitId: params.visitId },
      })
    return queryClient.fetchQuery(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Vacinação de ${loaderData.name}` : 'Vacinação'),
  component: VaccinationPage,
})

function VaccinationPage() {
  const { visitId } = Route.useParams()
  const { step } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const visit = useVisit(visitId)
  const patient = usePatient(visit.patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    {
      label: patient.name,
      to: '/patients/$patientId',
      params: { patientId: patient.id },
    },
    {
      label: `Atendimento de ${formatDate(visit.visitedAt)}`,
      to: '/visits/$visitId',
      params: { visitId },
    },
    { label: 'Vacinação' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title={`Vacinação de ${patient.name}`}
        description="Uma etapa de cada vez. Cada etapa fica salva."
      />
      <VaccinationSteps
        visit={visit}
        patient={{
          name: patient.name,
          birthDate: patient.birthDate,
          scale: patient.species.bodyConditionScale,
        }}
        step={step}
        onStepChange={(next) => navigate({ search: { step: next } })}
      />
    </div>
  )
}
