import { api } from '@/lib/api-client'
import type { User } from '@/types/models'

// O que o vet pode mudar no próprio perfil. O e-mail, o tipo e o CRMV
// ficam de fora: a API recusa a requisição que tentar mudar.
export interface ProfileInput {
  name: string
  phone: string | null
  clinic: string | null
  city: string | null
  state: string | null
  specialty: string | null
  bio: string | null
}

export interface PasswordInput {
  currentPassword: string
  newPassword: string
}

export const getProfile = () => api<User>('/users/me')

export const updateProfile = (input: ProfileInput) =>
  api<User>('/users/me', { method: 'PATCH', body: input })

// null tira a foto
export const changeProfilePhoto = (file: File | null) => {
  if (!file) return api<User>('/users/me/photo', { method: 'DELETE' })
  const body = new FormData()
  body.append('file', file)
  return api<User>('/users/me/photo', { method: 'PUT', body })
}

// Rota do better-auth. revokeOtherSessions: quem estava logado em outro
// aparelho precisa entrar de novo com a senha nova.
export const changePassword = (input: PasswordInput) =>
  api<unknown>('/api/auth/change-password', {
    method: 'POST',
    body: { ...input, revokeOtherSessions: true },
  })
