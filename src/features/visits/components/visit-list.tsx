import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { DatePicker } from '@/components/date-picker'
import { EmptyState } from '@/components/empty-state'
import { EmptyVisits } from '@/components/illustrations/empty-illustrations'
import { SpeciesIcon } from '@/components/species-icon'
import { OpenVisitBadge } from '@/components/open-visit-badge'
import { StudentBadge } from '@/components/student-badge'
import { VaccinationBadge } from '@/components/vaccination-badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Species, Visit } from '@/types/models'
import { toVisitFilters, type VisitListFilters } from '../filters'
import { useVisitSearch } from '../hooks'

// As espécies vêm da rota: uma feature não importa a outra
interface VisitListProps {
  species: Species[]
  filters: VisitListFilters
  onFiltersChange: (filters: VisitListFilters) => void
}

const TYPES: { value: Visit['type'] | undefined; label: string }[] = [
  { value: undefined, label: 'Todos' },
  { value: 'consultation', label: 'Consultas' },
  { value: 'vaccination', label: 'Vacinações' },
]

const STATUSES: {
  value: VisitListFilters['status']
  label: string
}[] = [
  { value: undefined, label: 'Todos' },
  { value: 'open', label: 'Em andamento' },
  { value: 'finished', label: 'Finalizados' },
]

const chipClass = (active: boolean) =>
  cn(
    'flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-semibold transition-colors',
    active
      ? 'border-brand-500 bg-brand-100 text-brand-600'
      : 'bg-card text-muted-foreground hover:bg-muted',
  )

export const VisitList = ({
  species,
  filters,
  onFiltersChange,
}: VisitListProps) => {
  const { items, total, page, pageSize } = useVisitSearch(
    toVisitFilters(filters),
  )
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const hasFilters = Boolean(
    filters.speciesId ||
    filters.type ||
    filters.status ||
    filters.from ||
    filters.to,
  )

  // Todo filtro novo volta para a página 1
  const change = (next: Partial<Omit<VisitListFilters, 'page'>>) =>
    onFiltersChange({ ...filters, ...next, page: 1 })

  if (total === 0 && !hasFilters)
    return (
      <div className="bg-card shadow-card rounded-2xl">
        <EmptyState
          illustration={<EmptyVisits />}
          title="Nenhum atendimento registrado"
          description="Abra a ficha de um paciente para registrar o primeiro atendimento."
          action={
            <Button asChild>
              <Link to="/patients">Ver pacientes</Link>
            </Button>
          }
        />
      </div>
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5">
        {/* No celular, as espécies rolam para o lado em vez de ocupar a tela */}
        <div
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&>button]:shrink-0"
          role="group"
          aria-label="Filtrar por espécie"
        >
          <button
            type="button"
            className={chipClass(!filters.speciesId)}
            aria-pressed={!filters.speciesId}
            onClick={() => change({ speciesId: undefined })}
          >
            Todas as espécies
          </button>
          {species.map((item) => (
            <button
              key={item.id}
              type="button"
              className={chipClass(filters.speciesId === item.id)}
              aria-pressed={filters.speciesId === item.id}
              onClick={() => change({ speciesId: item.id })}
            >
              <SpeciesIcon species={item.name} className="size-4" />
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex w-full flex-col gap-1.5 sm:w-auto">
            <span className="text-sm leading-none font-medium" id="visits-type">
              Tipo
            </span>
            <div
              className="flex gap-2"
              role="group"
              aria-labelledby="visits-type"
            >
              {TYPES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={chipClass(filters.type === item.value)}
                  aria-pressed={filters.type === item.value}
                  onClick={() => change({ type: item.value })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex w-full flex-col gap-1.5 sm:w-auto">
            <span
              className="text-sm leading-none font-medium"
              id="visits-status"
            >
              Status
            </span>
            <div
              className="flex gap-2"
              role="group"
              aria-labelledby="visits-status"
            >
              {STATUSES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={chipClass(filters.status === item.value)}
                  aria-pressed={filters.status === item.value}
                  onClick={() => change({ status: item.value })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:w-48 sm:flex-none">
            <Label htmlFor="visits-from">De</Label>
            <DatePicker
              id="visits-from"
              value={filters.from ?? ''}
              onChange={(value) => change({ from: value || undefined })}
              max={filters.to}
              clearable
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:w-48 sm:flex-none">
            <Label htmlFor="visits-to">Até</Label>
            <DatePicker
              id="visits-to"
              value={filters.to ?? ''}
              onChange={(value) => change({ to: value || undefined })}
              clearable
            />
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              onClick={() =>
                onFiltersChange({
                  speciesId: undefined,
                  type: undefined,
                  status: undefined,
                  from: undefined,
                  to: undefined,
                  page: 1,
                })
              }
            >
              <X />
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      {total === 0 ? (
        <p className="text-muted-foreground py-10 text-center">
          Nenhum atendimento encontrado com esse filtro.
        </p>
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            {total} {total === 1 ? 'atendimento' : 'atendimentos'}
          </p>
          <ul className="bg-card shadow-card divide-y rounded-2xl">
            {items.map((visit) => (
              <li key={visit.id}>
                <Link
                  to="/visits/$visitId"
                  params={{ visitId: visit.id }}
                  className="hover:bg-muted/60 focus-visible:ring-ring/50 flex items-center gap-4 px-5 py-4 outline-none first:rounded-t-2xl last:rounded-b-2xl focus-visible:ring-3"
                >
                  <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-full">
                    <SpeciesIcon
                      species={visit.patient.species.name}
                      className="size-5"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-bold">{visit.patient.name}</span>
                      <span className="text-muted-foreground text-sm">
                        {visit.patient.species.name}, {visit.patient.breed.name}
                      </span>
                      {visit.type === 'vaccination' && <VaccinationBadge />}
                      {!visit.finishedAt && <OpenVisitBadge />}
                      {visit.authorType === 'student' && <StudentBadge />}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-sm">
                      {formatDateTime(visit.visitedAt)}
                      {visit.guardian && ` · ${visit.guardian.name}`}
                    </p>
                    {visit.type === 'vaccination' ? (
                      <p className="mt-1 line-clamp-1 text-sm">
                        {visit.vaccines.length > 0 ? (
                          visit.vaccines.join(', ')
                        ) : (
                          <span className="text-muted-foreground">
                            Nenhuma vacina registrada
                          </span>
                        )}
                      </p>
                    ) : (
                      visit.assessment && (
                        <p className="mt-1 line-clamp-1 text-sm">
                          {visit.assessment}
                        </p>
                      )
                    )}
                  </div>
                  <ChevronRight className="text-muted-foreground size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav
              className="flex items-center justify-between gap-3"
              aria-label="Páginas"
            >
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => onFiltersChange({ ...filters, page: page - 1 })}
              >
                <ChevronLeft />
                Anterior
              </Button>
              <span className="text-muted-foreground text-sm">
                Página {page} de {pages}
              </span>
              <Button
                variant="outline"
                disabled={page >= pages}
                onClick={() => onFiltersChange({ ...filters, page: page + 1 })}
              >
                Próxima
                <ChevronRight />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
