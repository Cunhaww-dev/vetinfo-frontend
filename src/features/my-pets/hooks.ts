import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createMyPet,
  getMyPet,
  getMyPetRecord,
  listMyPetAccesses,
  listMyPetChanges,
  listMyPets,
  renameMyPet,
  revokeMyPetAccess,
  uploadMyPetPhoto,
  type MyPetInput,
} from './api'

// Tudo do tutor fica embaixo de ['my-pets']: invalidar a raiz atualiza tudo
export const myPetsQuery = queryOptions({
  queryKey: ['my-pets'],
  queryFn: listMyPets,
})

export const myPetQuery = (petId: string) =>
  queryOptions({ queryKey: ['my-pets', petId], queryFn: () => getMyPet(petId) })

export const myPetRecordQuery = (petId: string) =>
  queryOptions({
    queryKey: ['my-pets', petId, 'record'],
    queryFn: () => getMyPetRecord(petId),
  })

export const myPetAccessesQuery = (petId: string) =>
  queryOptions({
    queryKey: ['my-pets', petId, 'accesses'],
    queryFn: () => listMyPetAccesses(petId),
  })

export const myPetChangesQuery = (petId: string) =>
  queryOptions({
    queryKey: ['my-pets', petId, 'changes'],
    queryFn: () => listMyPetChanges(petId),
  })

export const useMyPets = () => useSuspenseQuery(myPetsQuery).data
export const useMyPet = (petId: string) =>
  useSuspenseQuery(myPetQuery(petId)).data
export const useMyPetRecord = (petId: string) =>
  useSuspenseQuery(myPetRecordQuery(petId)).data
export const useMyPetAccesses = (petId: string) =>
  useSuspenseQuery(myPetAccessesQuery(petId)).data
export const useMyPetChanges = (petId: string) =>
  useSuspenseQuery(myPetChangesQuery(petId)).data

const useInvalidateMyPets = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['my-pets'] })
}

export const useCreateMyPet = () => {
  const invalidate = useInvalidateMyPets()
  return useMutation({
    mutationFn: async ({
      input,
      photo,
    }: {
      input: MyPetInput
      photo: File | null
    }) => {
      const pet = await createMyPet(input)
      // O pet já existe: se a foto falhar, ele envia de novo na página do pet
      return photo ? uploadMyPetPhoto(pet.id, photo).catch(() => pet) : pet
    },
    onSuccess: invalidate,
  })
}

export const useRenameMyPet = (petId: string) => {
  const invalidate = useInvalidateMyPets()
  return useMutation({
    mutationFn: (name: string) => renameMyPet(petId, name),
    onSuccess: invalidate,
  })
}

export const useUploadMyPetPhoto = (petId: string) => {
  const invalidate = useInvalidateMyPets()
  return useMutation({
    mutationFn: (file: File) => uploadMyPetPhoto(petId, file),
    onSuccess: invalidate,
  })
}

export const useRevokeMyPetAccess = (petId: string) => {
  const invalidate = useInvalidateMyPets()
  return useMutation({
    mutationFn: (accessId: string) => revokeMyPetAccess(petId, accessId),
    onSuccess: invalidate,
  })
}
