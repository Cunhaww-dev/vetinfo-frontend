import { useMutation, useQueryClient } from '@tanstack/react-query'
import { acceptInvite, createOwnerInvite, createVetInvite } from './api'
import { clearPendingInvite } from './pending-invite'

export const useCreateOwnerInvite = () =>
  useMutation({ mutationFn: createOwnerInvite })

export const useCreateVetInvite = () =>
  useMutation({ mutationFn: createVetInvite })

export const useAcceptInvite = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: acceptInvite,
    onSuccess: () => {
      clearPendingInvite()
      // O tutor ganhou um pet, ou o vet ganhou um paciente
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['my-pets'] }),
        queryClient.invalidateQueries({ queryKey: ['patients'] }),
      ])
    },
  })
}
