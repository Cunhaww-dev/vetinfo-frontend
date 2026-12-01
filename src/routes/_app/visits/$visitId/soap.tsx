import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { SoapSteps } from '@/features/visits/components/soap-steps'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { SOAP_FIELDS } from '@/features/visits/soap'
import { formatDate } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'
import type { Soap } from '@/types/models'

const STEPS = SOAP_FIELDS.map(({ name }) => name)
const isStep = (value: unknown): value is keyof Soap =>
  STEPS.includes(value as keyof Soap)

// /visits/:id/soap?step=objective. A etapa fica na URL: o voltar do
// navegador volta uma etapa, e o link "continuar" abre direto na certa.
export const Route = createFileRoute('/_app/visits/$visitId/soap')({
  validateSearch: (search): { step: keyof Soap } => ({
    step: isStep(search.step) ? search.step : 'subjective',
  }),
  loader: async ({ context: { queryClient }, params }) => {
    const visit = await queryClient.fetchQuery(visitQuery(params.visitId))
    // A vacinação não tem SOAP, e o atendimento finalizado não muda mais
    if (visit.type === 'vaccination' || visit.finishedAt)
      throw redirect({
        to: '/visits/$visitId',
        params: { visitId: params.visitId },
      })
    return queryClient.fetchQuery(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `SOAP de ${loaderData.name}` : 'SOAP'),
  component: SoapPage,
})

function SoapPage() {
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
    { label: 'SOAP' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <PageHeader
        title={`Consulta de ${patient.name}`}
        description="Preencha uma parte de cada vez. Cada etapa fica salva."
      />
      <SoapSteps
        key={step}
        visit={visit}
        step={step}
        onStepChange={(next) => navigate({ search: { step: next } })}
      />
    </div>
  )
}
