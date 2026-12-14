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
  specialties: string[]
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

// Rota do better-auth: como a pessoa pode entrar. "credential" = tem senha.
export const listLoginMethods = async () => {
  const accounts = await api<{ providerId: string }[]>(
    '/api/auth/list-accounts',
  )
  return accounts.map(({ providerId }) => providerId)
}

// Quem entrou pelo Google cria a primeira senha (não pede a atual)
export const setPassword = (newPassword: string) =>
  api<null>('/users/me/password', { method: 'POST', body: { newPassword } })

// Rota do better-auth. revokeOtherSessions: quem estava logado em outro
// aparelho precisa entrar de novo com a senha nova.
export const changePassword = (input: PasswordInput) =>
  api<unknown>('/api/auth/change-password', {
    method: 'POST',
    body: { ...input, revokeOtherSessions: true },
  })
