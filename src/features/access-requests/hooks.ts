import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import {
  approveRequest,
  cancelRequest,
  declineRequest,
  listReceivedRequests,
  listSentRequests,
  requestAccess,
} from './api'

// O vet: os pedidos que ele fez
export const sentRequestsQuery = queryOptions({
  queryKey: ['access-requests', 'sent'],
  queryFn: listSentRequests,
})

// O tutor: os pedidos sem resposta para o e-mail dele
export const receivedRequestsQuery = queryOptions({
  queryKey: ['access-requests', 'received'],
  queryFn: listReceivedRequests,
})

export const useRequestAccess = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requestAccess,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: sentRequestsQuery.queryKey }),
  })
}

export const useCancelRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelRequest,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: sentRequestsQuery.queryKey }),
  })
}

// Aprovar muda a lista de acessos dos pets: atualiza os dois
export const useApproveRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: approveRequest,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['access-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['my-pets'] }),
      ]),
  })
}

export const useDeclineRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: declineRequest,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['access-requests'] }),
  })
}
