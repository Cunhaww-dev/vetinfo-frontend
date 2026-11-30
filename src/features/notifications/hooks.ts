import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { Notification } from '@/types/models'
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationsRead,
} from './api'

export const notificationsQuery = queryOptions({
  queryKey: ['notifications'],
  queryFn: listNotifications,
  // O sino confere de novo a cada 5 minutos, sem recarregar a página
  refetchInterval: 5 * 60_000,
})

// Marca como lida na tela na hora (otimista). Se a API falhar, volta.
export const useMarkRead = () => {
  const queryClient = useQueryClient()
  const key = notificationsQuery.queryKey

  return useMutation({
    // ids undefined = todas
    mutationFn: (ids?: string[]) =>
      ids ? markNotificationsRead(ids) : markAllNotificationsRead(),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: key })
      const before = queryClient.getQueryData<Notification[]>(key)
      queryClient.setQueryData<Notification[]>(key, (items = []) =>
        items.map((item) =>
          !ids || ids.includes(item.id) ? { ...item, read: true } : item,
        ),
      )
      return { before }
    },
    onError: (_error, _ids, context) =>
      queryClient.setQueryData(key, context?.before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}
