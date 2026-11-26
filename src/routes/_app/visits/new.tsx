import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { guardiansQuery } from '@/features/guardians/hooks'
import { patientsQuery } from '@/features/patients/hooks'
import { QuickVisit } from '@/features/visits/components/quick-visit'
import { quickVisitRecentQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/visits/new')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(patientsQuery),
      queryClient.fetchQuery(guardiansQuery),
      // Os recentes não seguram a tela: chegam logo depois
      void queryClient.prefetchQuery(quickVisitRecentQuery),
    ]),
  head: () => pageTitle('Novo atendimento'),
  component: QuickVisitPage,
})

function QuickVisitPage() {
  useBreadcrumb([
    { label: 'Atendimentos', to: '/visits' },
    { label: 'Novo atendimento' },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-2xl">
      <PageHeader
        title="Novo atendimento"
        description="Escolha o paciente. Busque pelo nome do pet ou do tutor."
      />
      <QuickVisit />
    </div>
  )
}
