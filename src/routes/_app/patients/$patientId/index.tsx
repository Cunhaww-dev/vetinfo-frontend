import { createFileRoute } from '@tanstack/react-router'
import {
  ClipboardList,
  Paperclip,
  Pill,
  ShieldCheck,
  Syringe,
} from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PatientAttachments } from '@/features/attachments/components/patient-attachments'
import {
  attachmentTypesQuery,
  patientAttachmentsQuery,
} from '@/features/attachments/hooks'
import { PatientConsent } from '@/features/consents/components/patient-consent'
import { consentsQuery } from '@/features/consents/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { PatientMedications } from '@/features/medications/components/patient-medications'
import { patientMedicationsQuery } from '@/features/medications/hooks'
import { PatientDetails } from '@/features/patients/components/patient-details'
import { patientQuery, usePatient } from '@/features/patients/hooks'
import { VisitHistory } from '@/features/visits/components/visit-history'
import { NewVisitFab } from '@/features/visits/components/new-visit-fab'
import { WeightChart } from '@/features/visits/components/weight-chart'
import { patientVisitsQuery } from '@/features/visits/hooks'
import { PatientVaccines } from '@/features/vaccines/components/patient-vaccines'
import { patientVaccinesQuery } from '@/features/vaccines/hooks'
import { pageTitle } from '@/lib/page-title'

// A aba fica na URL: o voltar do navegador e o link copiado abrem a mesma aba
const TABS = [
  'visits',
  'medications',
  'vaccines',
  'attachments',
  'consent',
] as const
type Tab = (typeof TABS)[number]

const isTab = (value: unknown): value is Tab => TABS.includes(value as Tab)

export const Route = createFileRoute('/_app/patients/$patientId/')({
  validateSearch: (search): { tab?: Tab } =>
    isTab(search.tab) ? { tab: search.tab } : {},
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(patientQuery(params.patientId)),
      queryClient.fetchQuery(guardiansQuery),
      queryClient.fetchQuery(patientVisitsQuery(params.patientId)),
      queryClient.fetchQuery(patientMedicationsQuery(params.patientId)),
      queryClient.fetchQuery(patientVaccinesQuery(params.patientId)),
      queryClient.fetchQuery(patientAttachmentsQuery(params.patientId)),
      queryClient.fetchQuery(attachmentTypesQuery),
      queryClient.fetchQuery(consentsQuery(params.patientId)),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Paciente'),
  component: PatientPage,
})

function PatientPage() {
  const { patientId } = Route.useParams()
  const { tab = 'visits' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const guardians = useGuardians()
  const patient = usePatient(patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name },
  ])

  const changeTab = (next: string) =>
    navigate({
      search: next === 'visits' ? {} : { tab: next as Tab },
      replace: true,
      resetScroll: false,
    })

  return (
    // pb-16 no celular: o fim da página não fica embaixo do botão flutuante
    <div className="animate-fade-up pb-16 md:pb-0">
      <NewVisitFab patientId={patientId} />
      <PatientDetails patientId={patientId} guardians={guardians} />
      <div className="mt-5">
        <WeightChart patientId={patientId} />
      </div>

      <Tabs value={tab} onValueChange={changeTab} className="mt-6">
        <TabsList>
          <TabsTrigger value="visits">
            <ClipboardList />
            Atendimentos
          </TabsTrigger>
          <TabsTrigger value="medications">
            <Pill />
            Medicações
          </TabsTrigger>
          <TabsTrigger value="vaccines">
            <Syringe />
            Vacinas
          </TabsTrigger>
          <TabsTrigger value="attachments">
            <Paperclip />
            Anexos
          </TabsTrigger>
          <TabsTrigger value="consent">
            <ShieldCheck />
            Consentimento
          </TabsTrigger>
        </TabsList>
        <TabsContent value="visits">
          <VisitHistory patientId={patientId} />
        </TabsContent>
        <TabsContent value="medications">
          <PatientMedications patientId={patientId} />
        </TabsContent>
        <TabsContent value="vaccines">
          <PatientVaccines
            patientId={patientId}
            birthDate={patient.birthDate}
          />
        </TabsContent>
        <TabsContent value="attachments">
          <PatientAttachments patientId={patientId} />
        </TabsContent>
        <TabsContent value="consent">
          <PatientConsent
            patientId={patientId}
            patientName={patient.name}
            guardian={guardians.find(({ id }) => id === patient.guardianId)}
            guardians={guardians}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
