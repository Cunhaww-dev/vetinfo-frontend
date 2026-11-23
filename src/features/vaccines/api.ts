import { api } from '@/lib/api-client'
import type { DueVaccine, Vaccine } from '@/types/models'

// O visitId só vai no POST: a vacina não muda de atendimento depois
export type VaccineInput = Pick<
  Vaccine,
  'name' | 'appliedAt' | 'nextDoseAt' | 'manufacturer' | 'batch' | 'notes'
>

export const listPatientVaccines = (patientId: string) =>
  api<Vaccine[]>(`/patients/${patientId}/vaccines`)

export const listVisitVaccines = (visitId: string) =>
  api<Vaccine[]>(`/visits/${visitId}/vaccines`)

// As próximas doses de todos os pacientes, com as atrasadas
export const listDueVaccines = (days: number) =>
  api<DueVaccine[]>(`/vaccines/due?days=${days}`)

export const createVaccine = (
  patientId: string,
  input: VaccineInput & { visitId: string | null },
) =>
  api<Vaccine>(`/patients/${patientId}/vaccines`, {
    method: 'POST',
    body: input,
  })

export const updateVaccine = (vaccineId: string, input: VaccineInput) =>
  api<Vaccine>(`/vaccines/${vaccineId}`, { method: 'PATCH', body: input })

export const deleteVaccine = (vaccineId: string) =>
  api<null>(`/vaccines/${vaccineId}`, { method: 'DELETE' })
