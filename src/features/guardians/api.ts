import { api } from '@/lib/api-client'
import type { Address, Guardian } from '@/types/models'

// O complemento é o único campo do endereço que pode ficar vazio
export type AddressInput = Omit<Address, 'complement'> & {
  complement: string | null
}

export interface CreateGuardianInput {
  name: string
  phone: string
  email: string
  cpf: string | null
  birthDate: string
  address: AddressInput | null
}

// O PATCH só muda o contato. O endereço tem rota própria (PUT).
export type UpdateGuardianInput = Omit<CreateGuardianInput, 'address'>

export const listGuardians = () => api<Guardian[]>('/guardians')

export const getGuardian = (guardianId: string) =>
  api<Guardian>(`/guardians/${guardianId}`)

export const createGuardian = (input: CreateGuardianInput) =>
  api<Guardian>('/guardians', { method: 'POST', body: input })

export const updateGuardian = (
  guardianId: string,
  input: UpdateGuardianInput,
) => api<Guardian>(`/guardians/${guardianId}`, { method: 'PATCH', body: input })

export const changeGuardianAddress = (
  guardianId: string,
  address: AddressInput,
) =>
  api<Guardian>(`/guardians/${guardianId}/address`, {
    method: 'PUT',
    body: address,
  })

// Soft delete. O back recusa o tutor que ainda tem pacientes (GUARDIAN_HAS_PATIENTS)
export const deleteGuardian = (guardianId: string) =>
  api<null>(`/guardians/${guardianId}`, { method: 'DELETE' })
