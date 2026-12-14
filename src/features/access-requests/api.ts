import { api } from '@/lib/api-client'
import type { AccessRequest, ReceivedAccessRequest } from '@/types/models'

// O vet pede para ver os pets de um tutor pelo e-mail. O tutor escolhe os pets.

export const requestAccess = (input: { email: string; message: string }) =>
  api<AccessRequest>('/access-requests', {
    method: 'POST',
    body: { email: input.email, message: input.message || null },
  })

export const listSentRequests = () => api<AccessRequest[]>('/access-requests')

export const cancelRequest = (requestId: string) =>
  api<void>(`/access-requests/${requestId}`, { method: 'DELETE' })

export const listReceivedRequests = () =>
  api<ReceivedAccessRequest[]>('/me/access-requests')

export const approveRequest = (input: {
  requestId: string
  patientIds: string[]
}) =>
  api<{ patientIds: string[] }>(
    `/me/access-requests/${input.requestId}/approve`,
    { method: 'POST', body: { patientIds: input.patientIds } },
  )

export const declineRequest = (requestId: string) =>
  api<void>(`/me/access-requests/${requestId}/decline`, { method: 'POST' })
