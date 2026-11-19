import { api } from '@/lib/api-client'
import type { Share, SharedRecord, ShareType } from '@/types/models'

export interface ShareInput {
  type: ShareType
  // Só no código do tutor. No estudo vai null.
  guardianId: string | null
  patientIds: string[]
  recipientName: string | null
  expiresAt: string
  maxUses: number | null
}

export interface ShareUse {
  usedAt: string
  ipAddress: string | null
  userAgent: string | null
}

export interface ShareWithUses extends Share {
  uses: ShareUse[]
}

export const listShares = () => api<Share[]>('/shares')

export const getShare = (shareId: string) =>
  api<ShareWithUses>(`/shares/${shareId}`)

export const createShare = (input: ShareInput) =>
  api<Share>('/shares', { method: 'POST', body: input })

export const revokeShare = (shareId: string) =>
  api<Share>(`/shares/${shareId}/revoke`, { method: 'POST' })

// Rota pública, sem sessão. Cada chamada conta um uso do código.
export const openSharedRecord = (code: string) =>
  api<SharedRecord>(`/public/shares/${encodeURIComponent(code)}`)
