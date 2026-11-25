import { Link } from '@tanstack/react-router'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/empty-state'
import { EmptyGuardians } from '@/components/illustrations/empty-illustrations'
import { Pagination } from '@/components/pagination'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useClientPagination } from '@/hooks/use-client-pagination'
import { normalizeText } from '@/lib/format'
import { useGuardians } from '../hooks'
import { GuardianCard } from './guardian-card'

export const GuardianList = () => {
  const guardians = useGuardians()
  const [search, setSearch] = useState('')
  // A lista já está no cache. Filtrar aqui evita uma chamada por letra.
  const filtered = guardians.filter((guardian) =>
    normalizeText(guardian.name).includes(normalizeText(search.trim())),
  )
  const paged = useClientPagination(filtered, search.trim())

  if (guardians.length === 0)
    return (
      <div className="bg-card shadow-card rounded-2xl">
        <EmptyState
          illustration={<EmptyGuardians />}
          title="Nenhum tutor cadastrado"
          description="Cadastre o tutor para ligar os pacientes a ele e ter o contato à mão."
          action={
            <Button asChild>
              <Link to="/guardians/new">
                <Plus />
                Cadastrar tutor
              </Link>
            </Button>
          }
        />
      </div>
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="relative max-w-sm">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          placeholder="Buscar pelo nome"
          aria-label="Buscar tutor pelo nome"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">
          Nenhum tutor com “{search.trim()}”.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paged.items.map((guardian) => (
              <GuardianCard key={guardian.id} guardian={guardian} />
            ))}
          </div>
          <Pagination {...paged} />
        </>
      )}
    </div>
  )
}
