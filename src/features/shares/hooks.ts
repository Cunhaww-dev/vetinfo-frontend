import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createShare,
  getShare,
  listShares,
  revokeShare,
  type ShareInput,
} from './api'

// O status muda com o tempo (vence) e com os acessos. Sem cache longo.
export const sharesQuery = queryOptions({
  queryKey: ['shares'],
  queryFn: listShares,
})

export const shareQuery = (shareId: string) =>
  queryOptions({
    queryKey: ['shares', shareId],
    queryFn: () => getShare(shareId),
  })

export const useShares = () => useSuspenseQuery(sharesQuery).data

export const useShare = (shareId: string) =>
  useSuspenseQuery(shareQuery(shareId)).data

export const useCreateShare = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ShareInput) => createShare(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shares'] }),
  })
}

export const useRevokeShare = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (shareId: string) => revokeShare(shareId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shares'] }),
  })
}
