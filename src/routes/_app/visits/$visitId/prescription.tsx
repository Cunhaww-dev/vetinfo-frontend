import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, Printer } from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { Button } from '@/components/ui/button'
import { formatCrmv } from '@/features/auth/crmv'
import { useCurrentUser } from '@/features/auth/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { Prescription } from '@/features/medications/components/prescription'
import {
  useVisitMedications,
  visitMedicationsQuery,
} from '@/features/medications/hooks'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { useVisit, visitQuery } from '@/features/visits/hooks'
import { formatDate } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'
import type { Address } from '@/types/models'

export const Route = createFileRoute('/_app/visits/$visitId/prescription')({
  loader: async ({ context: { queryClient }, params }) => {
    const [visit] = await Promise.all([
      queryClient.fetchQuery(visitQuery(params.visitId)),
      queryClient.fetchQuery(visitMedicationsQuery(params.visitId)),
      queryClient.fetchQuery(guardiansQuery),
    ])
    return queryClient.fetchQuery(patientQuery(visit.patientId))
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Receita de ${loaderData.name}` : 'Receita'),
  component: PrescriptionPage,
})

const formatAddress = (address: Address | null) =>
  address &&
  `${address.street}, ${address.number}${address.complement ? ` (${address.complement})` : ''}, ${address.district}, ${address.city}/${address.state}`

function PrescriptionPage() {
  const { visitId } = Route.useParams()
  const visit = useVisit(visitId)
  const patient = usePatient(visit.patientId)
  const medications = useVisitMedications(visitId)
  const guardian = useGuardians().find(({ id }) => id === patient.guardianId)
  const user = useCurrentUser()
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
    { label: 'Receita' },
  ])

  return (
    <div className="animate-fade-up">
      <div className="mx-auto mb-5 flex max-w-[794px] flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="ghost" asChild>
          <Link to="/visits/$visitId" params={{ visitId }}>
            <ArrowLeft />
            Voltar ao atendimento
          </Link>
        </Button>
        <Button onClick={() => window.print()} disabled={!medications.length}>
          <Printer />
          Imprimir ou salvar PDF
        </Button>
      </div>
      {medications.length === 0 ? (
        <p className="bg-card shadow-card text-muted-foreground mx-auto max-w-[794px] rounded-2xl p-6 text-center text-sm">
          Este atendimento não tem medicação. Prescreva antes de gerar a
          receita.
        </p>
      ) : (
        <Prescription
          medications={medications}
          visitedAt={visit.visitedAt}
          vet={{
            name: user.name,
            crmv: user.crmv ? formatCrmv(user.crmv) : null,
            isStudent: user.type === 'student',
          }}
          patient={{
            name: patient.name,
            species: patient.species.name,
            breed: patient.breed.name,
            sex: patient.sex,
            birthDate: patient.birthDate,
            weightKg: visit.vitalSigns.weightKg,
          }}
          guardian={
            guardian && {
              name: guardian.name,
              phone: guardian.phone,
              address: formatAddress(guardian.address),
            }
          }
        />
      )}
    </div>
  )
}
