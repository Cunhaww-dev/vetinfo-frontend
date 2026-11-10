import { api } from '@/lib/api-client'
import type { Patient } from '@/types/models'

// O POST e o PATCH recebem os mesmos campos. A espécie vem pela raça.
// O id e a data do cadastro (createdAt) quem cria é o backend.
export type PatientInput = Omit<Patient, 'id' | 'createdAt'>

export const listPatients = (guardianId?: string) =>
  api<Patient[]>(
    guardianId ? `/patients?guardianId=${guardianId}` : '/patients',
  )

export const getPatient = (patientId: string) =>
  api<Patient>(`/patients/${patientId}`)

export const createPatient = (input: PatientInput) =>
  api<Patient>('/patients', { method: 'POST', body: input })

export const updatePatient = (patientId: string, input: PatientInput) =>
  api<Patient>(`/patients/${patientId}`, { method: 'PATCH', body: input })
