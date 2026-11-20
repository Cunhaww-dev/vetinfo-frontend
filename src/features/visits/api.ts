import { api } from '@/lib/api-client'
import type {
  LatestVitalSigns,
  RecentPatient,
  Soap,
  Visit,
  VitalSigns,
} from '@/types/models'

// O POST e o PATCH recebem os mesmos campos. O autor vem da sessão.
// A escala do escore vem da espécie, no back. O front manda só a nota.
// Sem o bodyConditionScore (undefined), o back mantém o escore salvo e a escala dele.
export interface VisitInput {
  visitedAt: string
  vitalSigns: Omit<VitalSigns, 'bodyConditionScale' | 'bodyConditionScore'> & {
    bodyConditionScore?: number | null
  }
  soap: Soap
}

export const listVisits = (patientId: string) =>
  api<Visit[]>(`/patients/${patientId}/visits`)

export const getLatestVitalSigns = (patientId: string) =>
  api<LatestVitalSigns>(`/patients/${patientId}/vital-signs/latest`)

// Os pacientes atendidos há pouco: um por paciente, do mais novo ao mais velho
export const listRecentPatients = (limit: number) =>
  api<RecentPatient[]>(`/visits/recent?limit=${limit}`)

export const getVisit = (visitId: string) => api<Visit>(`/visits/${visitId}`)

export const createVisit = (patientId: string, input: VisitInput) =>
  api<Visit>(`/patients/${patientId}/visits`, { method: 'POST', body: input })

export const updateVisit = (visitId: string, input: VisitInput) =>
  api<Visit>(`/visits/${visitId}`, { method: 'PATCH', body: input })

// Soft delete: o atendimento some com as medicações, vacinas e anexos dele
export const deleteVisit = (visitId: string) =>
  api<null>(`/visits/${visitId}`, { method: 'DELETE' })
