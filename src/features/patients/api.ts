import { api } from '@/lib/api-client'
import type { Patient, PatientChange } from '@/types/models'

// O POST e o PATCH recebem os mesmos campos. A espécie vem pela raça.
// O backend cria o id e o createdAt, e manda a raça e a espécie com nome
// só na resposta (o front envia só o breedId). A foto tem rota própria.
export type PatientInput = Omit<
  Patient,
  'id' | 'createdAt' | 'breed' | 'species' | 'photoUrl' | 'hasOwnerAccount'
>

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

// A foto vai em multipart/form-data, no campo "file". O back aceita só imagem.
export const uploadPatientPhoto = (patientId: string, file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api<Patient>(`/patients/${patientId}/photo`, {
    method: 'PUT',
    body: form,
  })
}

// Soft delete: o paciente some com tudo o que é dele, e os códigos dele são revogados
export const deletePatient = (patientId: string) =>
  api<null>(`/patients/${patientId}`, { method: 'DELETE' })

// Quem mudou os dados do pet: os vets com acesso e o tutor
export const listPatientChanges = (patientId: string) =>
  api<PatientChange[]>(`/patients/${patientId}/changes`)

export const removePatientPhoto = (patientId: string) =>
  api<Patient>(`/patients/${patientId}/photo`, { method: 'DELETE' })
