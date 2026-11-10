import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import type { BreedInfo, Catalog } from '@/types/models'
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

    const byBreedId = new Map<string, BreedInfo>()
    for (const item of species) {
      for (const breed of item.breeds)
        byBreedId.set(breed.id, { breed, species: item })
    }

    return { species, byBreedId }
  },
  staleTime: Infinity,
})

export const useCatalog = () => useSuspenseQuery(catalogQuery).data
