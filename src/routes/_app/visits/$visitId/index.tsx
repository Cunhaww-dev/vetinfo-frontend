import { createFileRoute } from '@tanstack/react-router'
import { formatDate } from '@/lib/format'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitAttachments } from '@/features/attachments/components/visit-attachments'
import {
  attachmentTypesQuery,
  visitAttachmentsQuery,
} from '@/features/attachments/hooks'
import { VisitMedications } from '@/features/medications/components/visit-medications'
import { visitMedicationsQuery } from '@/features/medications/hooks'
import { VisitVaccines } from '@/features/vaccines/components/visit-vaccines'
import { visitVaccinesQuery } from '@/features/vaccines/hooks'
import { FinishVisitBar } from '@/features/visits/components/finish-visit-bar'
import { VisitDetails } from '@/features/visits/components/visit-details'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/$visitId/')({
  // O paciente só é conhecido depois que o atendimento chega
  loader: async ({ context: { queryClient }, params }) => {
    const [visit] = await Promise.all([
      queryClient.fetchQuery(visitQuery(params.visitId)),
      queryClient.fetchQuery(visitMedicationsQuery(params.visitId)),
      queryClient.fetchQuery(visitVaccinesQuery(params.visitId)),
      queryClient.fetchQuery(visitAttachmentsQuery(params.visitId)),
      queryClient.fetchQuery(attachmentTypesQuery),
    ])
    // O paciente volta para o título da aba
    return queryClient.fetchQuery(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Atendimento de ${loaderData.name}` : 'Atendimento'),
  component: VisitPage,
})

function VisitPage() {
  const { visitId } = Route.useParams()
  const visit = useVisit(visitId)
  const { patientId } = visit
  const patient = usePatient(patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name, to: '/patients/$patientId', params: { patientId } },
    { label: `Atendimento de ${formatDate(visit.visitedAt)}` },
  ])

  const finished = Boolean(visit.finishedAt)
  const vaccines = (
    <VisitVaccines
      visitId={visitId}
      visitedAt={visit.visitedAt}
      patientId={patientId}
      birthDate={patient.birthDate}
      finished={finished}
    />
  )
  // Na vacinação, as vacinas vêm logo depois dos sinais vitais, e não tem medicação
  const isVaccination = visit.type === 'vaccination'

  return (
    <div className="animate-fade-up mx-auto flex max-w-4xl flex-col gap-5">
      <VisitDetails visitId={visitId} patientName={patient.name} />
      {/* Vacinação: só as vacinas. Consulta: medicações e, se precisar,
          a vacina de reforço aplicada na mesma visita. */}
      {isVaccination ? (
        vaccines
      ) : (
        <VisitMedications visitId={visitId} finished={finished} />
      )}
      {!isVaccination && vaccines}
      <VisitAttachments visitId={visitId} />
      {/* O último passo, depois de tudo: só no atendimento em andamento */}
      {!finished && <FinishVisitBar visit={visit} />}
    </div>
  )
}
