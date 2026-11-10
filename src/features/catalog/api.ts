import { api } from '@/lib/api-client'
import type { Breed, Species } from '@/types/models'

export const listSpecies = () => api<Species[]>('/species')

export const listBreeds = (speciesId: string) =>
  api<Breed[]>(`/species/${speciesId}/breeds`)
