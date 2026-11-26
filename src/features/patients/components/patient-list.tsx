import { Link } from '@tanstack/react-router'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/empty-state'
import { EmptyPatients } from '@/components/illustrations/empty-illustrations'
import { Pagination } from '@/components/pagination'
import { Button } from '@/components/ui/button'
import { SpeciesIcon } from '@/components/species-icon'
import { Input } from '@/components/ui/input'
import { useClientPagination } from '@/hooks/use-client-pagination'
import { normalizeText } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Catalog, Guardian } from '@/types/models'
import { usePatients } from '../hooks'
import { PatientCard } from './patient-card'
import { PatientRow } from './patient-row'

// O catálogo e os tutores vêm da rota: uma feature não importa a outra
interface PatientListProps {
  catalog: Catalog
  guardians: Guardian[]
}

export const PatientList = ({ catalog, guardians }: PatientListProps) => {
  const patients = usePatients()
  const [search, setSearch] = useState('')
  // null = todas as espécies
  const [speciesId, setSpeciesId] = useState<string | null>(null)

  const guardianNames = new Map(guardians.map((g) => [g.id, g.name]))
  const guardianName = (guardianId: string | null) =>
    guardianId ? (guardianNames.get(guardianId) ?? null) : null

  // A busca acha o paciente pelo nome dele ou pelo nome do tutor
  const term = normalizeText(search.trim())
  const filtered = patients.filter((patient) => {
    if (speciesId && patient.species.id !== speciesId) return false
    const names = `${patient.name} ${guardianName(patient.guardianId) ?? ''}`
    return normalizeText(names).includes(term)
  })

  const paged = useClientPagination(filtered, `${term}|${speciesId}`)

  if (patients.length === 0)
    return (
      <div className="bg-card shadow-card rounded-2xl">
        <EmptyState
          illustration={<EmptyPatients />}
          title="Nenhum paciente cadastrado"
          description="Cadastre o primeiro paciente para começar a registrar os atendimentos."
          action={
            <Button asChild>
              <Link to="/patients/new">
                <Plus />
                Cadastrar paciente
              </Link>
            </Button>
          }
        />
      </div>
    )

  const chipClass = (active: boolean) =>
    cn(
      'flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-semibold transition-[color,background-color,border-color,scale] active:scale-95',
      active
        ? 'border-brand-500 bg-brand-100 text-brand-600'
        : 'bg-card text-muted-foreground hover:bg-muted',
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
          <Input
            type="search"
            placeholder="Buscar pelo paciente ou tutor"
            aria-label="Buscar pelo nome do paciente ou do tutor"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-10"
          />
        </div>
        {/* No celular, as espécies rolam para o lado em vez de ocupar a tela */}
        <div
          className="-mx-4 flex w-[calc(100%+2rem)] [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&>button]:shrink-0"
          role="group"
          aria-label="Filtrar por espécie"
        >
          <button
            type="button"
            className={chipClass(speciesId === null)}
            aria-pressed={speciesId === null}
            onClick={() => setSpeciesId(null)}
          >
            Todos
          </button>
          {catalog.species.map((species) => (
            <button
              key={species.id}
              type="button"
              className={chipClass(speciesId === species.id)}
              aria-pressed={speciesId === species.id}
              onClick={() => setSpeciesId(species.id)}
            >
              <SpeciesIcon species={species.name} className="size-4" />
              {species.name}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">
          Nenhum paciente encontrado com esse filtro.
        </p>
      ) : (
        <>
          {/* No celular, linhas compactas. Do tablet para cima, os cards. */}
          <ul className="bg-card shadow-card divide-y rounded-2xl sm:hidden">
            {paged.items.map((patient) => (
              <PatientRow
                key={patient.id}
                patient={patient}
                guardianName={guardianName(patient.guardianId)}
              />
            ))}
          </ul>
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {paged.items.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                guardianName={guardianName(patient.guardianId)}
              />
            ))}
          </div>
          <Pagination {...paged} />
        </>
      )}
    </div>
  )
}
