import { api } from '@/lib/api-client'
import type { Notification } from '@/types/models'

export const listNotifications = () => api<Notification[]>('/notifications')

export const markNotificationsRead = (ids: string[]) =>
  api<null>('/notifications/read', { method: 'POST', body: { ids } })

export const markAllNotificationsRead = () =>
  api<null>('/notifications/read-all', { method: 'POST', body: {} })
