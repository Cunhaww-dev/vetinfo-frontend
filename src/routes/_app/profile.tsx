import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { SpeciesIcon } from '@/components/species-icon'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { guardiansQuery, useGuardians } from '@/features/guardians/hooks'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
import { PasswordForm } from '@/features/profile/components/password-form'
import { ProfileAbout } from '@/features/profile/components/profile-about'
import { ProfileCover } from '@/features/profile/components/profile-cover'
import { ProfileForm } from '@/features/profile/components/profile-form'
import {
  loginMethodsQuery,
  profileQuery,
  useProfile,
} from '@/features/profile/hooks'
import { quickVisitRecentQuery } from '@/features/visits/hooks'
import { formatDate } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

// A aba fica na URL: o voltar do navegador e o link copiado abrem a mesma aba
const TABS = ['profile', 'edit', 'security'] as const
type Tab = (typeof TABS)[number]

const isTab = (value: unknown): value is Tab => TABS.includes(value as Tab)

export const Route = createFileRoute('/_app/profile')({
  validateSearch: (search): { tab?: Tab } =>
    isTab(search.tab) && search.tab !== 'profile' ? { tab: search.tab } : {},
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(profileQuery),
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(guardiansQuery),
      queryClient.prefetchQuery(quickVisitRecentQuery),
      queryClient.prefetchQuery(loginMethodsQuery),
    ]),
  head: () => pageTitle('Meu perfil'),
  component: ProfilePage,
})

// Os últimos atendimentos, numa lista curta. Some se ainda não há atendimento.
const RecentList = () => {
  const { data: recent = [] } = useQuery(quickVisitRecentQuery)
  if (recent.length === 0)
    return (
      <p className="text-muted-foreground py-6 text-center text-sm">
        Os seus atendimentos aparecem aqui.
      </p>
    )

  return (
    <ul className="-mx-2 flex flex-col">
      {recent.map(({ visitId, visitedAt, patient }) => (
        <li key={visitId}>
          <Link
            to="/visits/$visitId"
            params={{ visitId }}
            className="hover:bg-muted active:bg-muted focus-visible:ring-ring/50 flex items-center gap-3 rounded-xl px-2 py-2.5 outline-none focus-visible:ring-3"
          >
            <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-full">
              <SpeciesIcon species={patient.species.name} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
                {patient.name}
              </span>
              <span className="text-muted-foreground block text-[13px]">
                {patient.species.name}, atendido em {formatDate(visitedAt)}
              </span>
            </span>
            <ChevronRight className="text-muted-foreground size-4 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function ProfilePage() {
  const { tab = 'profile' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const user = useProfile()
  const patients = usePatients()
  const guardians = useGuardians()
  useBreadcrumb([{ label: 'Meu perfil' }])

  const changeTab = (next: string) =>
    navigate({
      search: next === 'profile' ? {} : { tab: next as Tab },
      replace: true,
      resetScroll: false,
    })

  return (
    <Tabs
      value={tab}
      onValueChange={changeTab}
      className="animate-fade-up gap-5"
    >
      <ProfileCover user={user} editPhoto={tab === 'edit'} />
      <TabsContent value="profile">
        <ProfileAbout
          user={user}
          stats={[
            { label: 'Pacientes', value: patients.length },
            { label: 'Tutores', value: guardians.length },
          ]}
          recent={<RecentList />}
          onEdit={() => changeTab('edit')}
        />
      </TabsContent>
      <TabsContent value="edit">
        <ProfileForm user={user} />
      </TabsContent>
      <TabsContent value="security">
        <PasswordForm />
      </TabsContent>
    </Tabs>
  )
}
