import { api } from '@/lib/api-client'
import type { MyPet, PatientChange, PetAccess, PetRecord } from '@/types/models'

// As rotas do tutor. O back só deixa a conta de tutor, e só os pets dela.

export interface MyPetInput {
  breedId: string
  name: string
  sex: 'male' | 'female'
  neutered: boolean
  coatColor: string | null
  birthDate: string
}

export const listMyPets = () => api<MyPet[]>('/me/pets')

export const getMyPet = (petId: string) => api<MyPet>(`/me/pets/${petId}`)

export const createMyPet = (input: MyPetInput) =>
  api<MyPet>('/me/pets', { method: 'POST', body: input })

// O tutor só muda o nome. Os outros dados são do vet.
export const renameMyPet = (petId: string, name: string) =>
  api<MyPet>(`/me/pets/${petId}`, { method: 'PATCH', body: { name } })

export const uploadMyPetPhoto = (petId: string, file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api<MyPet>(`/me/pets/${petId}/photo`, { method: 'PUT', body: form })
}

export const getMyPetRecord = (petId: string) =>
  api<PetRecord>(`/me/pets/${petId}/record`)

export const listMyPetAccesses = (petId: string) =>
  api<PetAccess[]>(`/me/pets/${petId}/accesses`)

export const revokeMyPetAccess = (petId: string, accessId: string) =>
  api<null>(`/me/pets/${petId}/accesses/${accessId}`, { method: 'DELETE' })

export const listMyPetChanges = (petId: string) =>
  api<PatientChange[]>(`/me/pets/${petId}/changes`)
