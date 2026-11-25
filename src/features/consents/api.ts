import { api } from '@/lib/api-client'
import type { GuardianConsent } from '@/types/models'

// O tutor vem do paciente (o tutor atual). O front não escolhe.
export interface ConsentInput {
  termVersion: string
  acceptedAt: string
  notes: string | null
}

export const listConsents = (patientId: string) =>
  api<GuardianConsent[]>(`/patients/${patientId}/consents`)

// Os pacientes com consentimento ativo do tutor atual: os que podem ir para estudo
export const listConsentedPatients = () =>
  api<{ patientIds: string[] }>('/consents/active')

export const createConsent = (patientId: string, input: ConsentInput) =>
  api<GuardianConsent>(`/patients/${patientId}/consents`, {
    method: 'POST',
    body: input,
  })

export const revokeConsent = (consentId: string) =>
  api<GuardianConsent>(`/consents/${consentId}/revoke`, { method: 'POST' })
