import { createFileRoute } from '@tanstack/react-router'
import {
  ClipboardList,
  IdCard,
  Images,
  Paperclip,
  Pill,
  ShieldCheck,
  Syringe,
} from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PatientAttachments } from '@/features/attachments/components/patient-attachments'
import { PatientGallery } from '@/features/attachments/components/patient-gallery'
import {
  attachmentTypesQuery,
  patientAttachmentsQuery,
} from '@/features/attachments/hooks'
import { PatientConsent } from '@/features/consents/components/patient-consent'
import { consentsQuery } from '@/features/consents/hooks'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { ActiveMedicationsCard } from '@/features/medications/components/active-medications-card'
import { PatientMedications } from '@/features/medications/components/patient-medications'
import { patientMedicationsQuery } from '@/features/medications/hooks'
import {
  PatientCover,
  PatientSummary,
} from '@/features/patients/components/patient-details'
import {
  patientChangesQuery,
  patientQuery,
  usePatient,
  usePatientChanges,
} from '@/features/patients/hooks'
import { ChangeHistory } from '@/components/change-history'
import { OwnerInvite } from '@/features/invites/components/owner-invite'
import { VisitHistory } from '@/features/visits/components/visit-history'
import { NewVisitFab } from '@/features/visits/components/new-visit-fab'
import { WeightChart } from '@/features/visits/components/weight-chart'
import { patientVisitsQuery } from '@/features/visits/hooks'
import { PatientVaccines } from '@/features/vaccines/components/patient-vaccines'
import { patientVaccinesQuery } from '@/features/vaccines/hooks'
import { pageTitle } from '@/lib/page-title'

// A aba fica na URL: o voltar do navegador e o link copiado abrem a mesma aba
const TABS = [
  'summary',
  'visits',
  'medications',
  'vaccines',
  'photos',
  'attachments',
  'consent',
] as const
type Tab = (typeof TABS)[number]

const isTab = (value: unknown): value is Tab => TABS.includes(value as Tab)

export const Route = createFileRoute('/_app/patients/$patientId/')({
  validateSearch: (search): { tab?: Tab } =>
    isTab(search.tab) && search.tab !== 'summary' ? { tab: search.tab } : {},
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
      queryClient.fetchQuery(patientChangesQuery(params.patientId)),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Paciente'),
  component: PatientPage,
})

function PatientPage() {
  const { patientId } = Route.useParams()
  const { tab = 'summary' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const guardians = useGuardians()
  const patient = usePatient(patientId)
  const changes = usePatientChanges(patientId)
  useBreadcrumb([
    { label: 'Pacientes', to: '/patients' },
    { label: patient.name },
  ])

  const changeTab = (next: string) =>
    navigate({
      search: next === 'summary' ? {} : { tab: next as Tab },
      replace: true,
      resetScroll: false,
    })

  return (
    // pb-16 no celular: o fim da página não fica embaixo do botão flutuante
    <div className="animate-fade-up pb-16 md:pb-0">
      <NewVisitFab patientId={patientId} />
      <Tabs value={tab} onValueChange={changeTab} className="gap-5">
        <PatientCover
          patientId={patientId}
          tabs={
            <TabsList className="h-12 border-0 px-4 md:justify-end md:px-6">
              <TabsTrigger value="summary" className="h-12">
                <IdCard />
                Resumo
              </TabsTrigger>
              <TabsTrigger value="visits" className="h-12">
                <ClipboardList />
                Atendimentos
              </TabsTrigger>
              <TabsTrigger value="medications" className="h-12">
                <Pill />
                Medicações
              </TabsTrigger>
              <TabsTrigger value="vaccines" className="h-12">
                <Syringe />
                Vacinas
              </TabsTrigger>
              <TabsTrigger value="photos" className="h-12">
                <Images />
                Fotos
              </TabsTrigger>
              <TabsTrigger value="attachments" className="h-12">
                <Paperclip />
                Anexos
              </TabsTrigger>
              <TabsTrigger value="consent" className="h-12">
                <ShieldCheck />
                Consentimento
              </TabsTrigger>
            </TabsList>
          }
        />
        <TabsContent value="summary" className="flex flex-col gap-5">
          <PatientSummary
            patientId={patientId}
            guardians={guardians}
            ownerSlot={
              <OwnerInvite
                patientId={patientId}
                patientName={patient.name}
                hasOwnerAccount={patient.hasOwnerAccount}
              />
            }
          />
          <div className="animate-rise" style={{ animationDelay: '90ms' }}>
            <ActiveMedicationsCard patientId={patientId} />
          </div>
          <div className="animate-rise" style={{ animationDelay: '120ms' }}>
            <WeightChart patientId={patientId} />
          </div>
          <ChangeHistory changes={changes} />
        </TabsContent>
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
        <TabsContent value="photos">
          <PatientGallery patientId={patientId} />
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
