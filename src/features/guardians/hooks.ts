import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  changeGuardianAddress,
  createGuardian,
  deleteGuardian,
  getGuardian,
  listGuardians,
  updateGuardian,
  type AddressInput,
  type CreateGuardianInput,
  type UpdateGuardianInput,
} from './api'
import { invalidateAfterDelete } from '@/lib/invalidate-after-delete'

// As chaves começam todas com 'guardians'. Assim, invalidar ['guardians']
// atualiza a lista e todos os detalhes de uma vez.
export const guardiansQuery = queryOptions({
  queryKey: ['guardians'],
  queryFn: listGuardians,
})

export const guardianQuery = (guardianId: string) =>
  queryOptions({
    queryKey: ['guardians', guardianId],
    queryFn: () => getGuardian(guardianId),
  })

export const useGuardians = () => useSuspenseQuery(guardiansQuery).data

export const useGuardian = (guardianId: string) =>
  useSuspenseQuery(guardianQuery(guardianId)).data

export const useCreateGuardian = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateGuardianInput) => createGuardian(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['guardians'] }),
  })
}

interface UpdateGuardianVariables {
  contact: UpdateGuardianInput
  // null = o endereço não mudou, então não chama o PUT
  address: AddressInput | null
}

// Uma tela de edição, duas rotas na API: PATCH no contato e PUT no endereço
export const useUpdateGuardian = (guardianId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ contact, address }: UpdateGuardianVariables) => {
      const guardian = await updateGuardian(guardianId, contact)
      if (!address) return guardian
      return changeGuardianAddress(guardianId, address)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['guardians'] }),
  })
}

export const useDeleteGuardian = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (guardianId: string) => deleteGuardian(guardianId),
    onSuccess: (_, guardianId) =>
      invalidateAfterDelete(queryClient, 'guardianId', guardianId),
  })
}
