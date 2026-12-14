import { api } from '@/lib/api-client'
import type { CreatedInvite, InviteKind } from '@/types/models'

// O que a tela do convite mostra antes do login
export interface InvitePreview {
  kind: InviteKind
  expiresAt: string
  patient: { name: string; species: string; breed: string }
  createdBy: { name: string; crmv: string | null }
  // Convite de dono: o e-mail que recebeu, com parte escondida
  sentTo: string | null
}

export interface AcceptedInvite {
  kind: InviteKind
  patientId: string
}

// O vet convida o tutor para ser o dono do pet (vale 7 dias)
export const createOwnerInvite = (patientId: string) =>
  api<CreatedInvite>(`/patients/${patientId}/invites`, { method: 'POST' })

// O tutor gera o QR code para o vet da clínica (vale 30 minutos)
export const createVetInvite = (patientId: string) =>
  api<CreatedInvite>(`/me/pets/${patientId}/invites`, { method: 'POST' })

export const previewInvite = (code: string) =>
  api<InvitePreview>(`/invites/${encodeURIComponent(code)}`)

// confirm: o tutor confirma que o pet é dele (o convite de dono pede)
export const acceptInvite = ({
  code,
  confirm = false,
}: {
  code: string
  confirm?: boolean
}) =>
  api<AcceptedInvite>(`/invites/${encodeURIComponent(code)}/accept`, {
    method: 'POST',
    body: { confirm },
  })
