import { api } from '@/lib/api-client'
import type { Medication } from '@/types/models'

// O POST e o PATCH recebem os mesmos campos. O `active` é calculado no back.
export type MedicationInput = Omit<
  Medication,
  'id' | 'visitId' | 'active' | 'createdAt'
>

export const listVisitMedications = (visitId: string) =>
  api<Medication[]>(`/visits/${visitId}/medications`)

// Todas as medicações do paciente, de todos os atendimentos
export const listPatientMedications = (patientId: string) =>
  api<Medication[]>(`/patients/${patientId}/medications`)

export const createMedication = (visitId: string, input: MedicationInput) =>
  api<Medication>(`/visits/${visitId}/medications`, {
    method: 'POST',
    body: input,
  })

export const updateMedication = (
  medicationId: string,
  input: MedicationInput,
) =>
  api<Medication>(`/medications/${medicationId}`, {
    method: 'PATCH',
    body: input,
  })

export const deleteMedication = (medicationId: string) =>
  api<null>(`/medications/${medicationId}`, { method: 'DELETE' })
