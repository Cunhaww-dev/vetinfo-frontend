import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
import { ShareList } from '@/features/shares/components/share-list'
import { sharesQuery } from '@/features/shares/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/shares/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(sharesQuery),
      queryClient.fetchQuery(patientsQuery),
    ]),
  head: () => pageTitle('Compartilhamentos'),
  component: SharesPage,
})

function SharesPage() {
  const patients = usePatients()
  useBreadcrumb([{ label: 'Compartilhamentos' }])

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Compartilhamentos"
        description="Códigos de acesso somente leitura, para o tutor ou para estudo."
        action={
          <Button asChild>
            <Link to="/shares/new">
              <Plus />
              Novo código
            </Link>
          </Button>
        }
      />
      <ShareList patients={patients} />
    </div>
  )
}
