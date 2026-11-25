import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { catalogQuery, useCatalog } from '@/features/catalog/hooks'
import { VisitList } from '@/features/visits/components/visit-list'
import {
  toVisitFilters,
  type VisitListFilters,
} from '@/features/visits/filters'
import { visitSearchQuery } from '@/features/visits/hooks'
import { pageTitle } from '@/lib/page-title'
import { DEFAULT_PAGE_SIZE, isPageSize } from '@/lib/pagination'

const isDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

// Os filtros ficam na URL: voltar da ficha do atendimento mantém a busca
export const Route = createFileRoute('/_app/visits/')({
  validateSearch: (search): VisitListFilters => ({
    speciesId:
      typeof search.speciesId === 'string' ? search.speciesId : undefined,
    type:
      search.type === 'consultation' || search.type === 'vaccination'
        ? search.type
        : undefined,
    status:
      search.status === 'open' || search.status === 'finished'
        ? search.status
        : undefined,
    from: isDate(search.from) ? search.from : undefined,
    to: isDate(search.to) ? search.to : undefined,
    page: Math.max(1, Number(search.page) || 1),
    pageSize: isPageSize(search.pageSize)
      ? Number(search.pageSize)
      : DEFAULT_PAGE_SIZE,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.fetchQuery(catalogQuery),
      queryClient.fetchQuery(visitSearchQuery(toVisitFilters(deps))),
    ]),
  head: () => pageTitle('Atendimentos'),
  component: VisitsPage,
})

function VisitsPage() {
  const catalog = useCatalog()
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  useBreadcrumb([{ label: 'Atendimentos' }])

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Atendimentos"
        description="Todos os atendimentos, de todos os pacientes."
      />
      <VisitList
        species={catalog.species}
        filters={filters}
        onFiltersChange={(search) => navigate({ search })}
      />
    </div>
  )
}
