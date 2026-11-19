import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import type { Catalog } from '@/types/models'
import { listBreeds, listSpecies } from './api'

// O catálogo é pequeno (3 espécies, 7 raças cada) e só muda pelo seed.
// Por isso ele vem inteiro numa query só, e não fica velho na sessão.
export const catalogQuery = queryOptions({
  queryKey: ['catalog'],
  queryFn: async (): Promise<Catalog> => {
    const speciesList = await listSpecies()
    const species = await Promise.all(
      speciesList.map(async (item) => ({
        ...item,
        breeds: await listBreeds(item.id),
      })),
    )

    return { species }
  },
  staleTime: Infinity,
})

export const useCatalog = () => useSuspenseQuery(catalogQuery).data
