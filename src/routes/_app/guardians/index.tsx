import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { GuardianList } from '@/features/guardians/components/guardian-list'
import { guardiansQuery } from '@/features/guardians/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/guardians/')({
  // Busca a lista antes de abrir a tela. Com o preload do router, a busca
  // começa quando o mouse passa em cima do link.
  loader: ({ context }) => context.queryClient.fetchQuery(guardiansQuery),
  head: () => pageTitle('Tutores'),
  component: GuardiansPage,
})

function GuardiansPage() {
  useBreadcrumb([{ label: 'Tutores' }])

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Tutores"
        description="Os responsáveis pelos seus pacientes."
        action={
          <Button asChild>
            <Link to="/guardians/new">
              <Plus />
              Novo tutor
            </Link>
          </Button>
        }
      />
      <GuardianList />
    </div>
  )
}
