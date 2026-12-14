import { api } from '@/lib/api-client'
import type { User, UserType } from '@/types/models'

// O better-auth devolve o usuário com os campos extras que o backend ensinou
// a ele (type e crmv). O OpenAPI não descreve esse formato, por isso o tipo é nosso.
export interface SessionUser {
  id: string
  name: string
  email: string
  type: UserType
  crmv: string | null
  // null = entrou pelo Google e ainda não escolheu o tipo (vet, estudante ou tutor)
  typeConfirmedAt: string | null
}

interface SessionResponse {
  user: SessionUser
}

export interface SignInInput {
  email: string
  password: string
  // Sem o e-mail confirmado, o login manda um link novo. Ele volta para cá.
  callbackURL?: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  type: UserType
  crmv: string | null
  // A tela para voltar depois de confirmar o e-mail (ex.: o convite do tutor)
  returnTo: string | null
}

export const getSession = async () => {
  const data = await api<SessionResponse | null>('/api/auth/get-session')
  return data?.user ?? null
}

export const signIn = (input: SignInInput) =>
  api<unknown>('/api/auth/sign-in/email', { method: 'POST', body: input })

// O back devolve a URL do Google. A página sai do app e volta pelo callback.
// Conta nova vai para o primeiro acesso. Erro volta para o login com ?error=.
export const signInWithGoogle = async () => {
  const origin = window.location.origin
  const { url } = await api<{ url: string }>('/api/auth/sign-in/social', {
    method: 'POST',
    body: {
      provider: 'google',
      callbackURL: `${origin}/`,
      newUserCallbackURL: `${origin}/welcome`,
      errorCallbackURL: `${origin}/login`,
    },
  })
  window.location.href = url
}

// Primeiro acesso: com o CRMV vira profissional, com null segue estudante.
// guardian: true vira tutor.
export type ConfirmTypeInput = { crmv: string | null; guardian?: boolean }

export const confirmUserType = (input: ConfirmTypeInput) =>
  api<User>('/users/me/type', { method: 'POST', body: input })

export const signOut = () =>
  api<unknown>('/api/auth/sign-out', { method: 'POST', body: {} })

export const registerUser = (input: RegisterInput) =>
  api<User>('/users', { method: 'POST', body: input })

export const activateCrmv = (crmv: string) =>
  api<User>('/users/me/crmv', { method: 'PATCH', body: { crmv } })

// O link do e-mail traz o token. Confirmado, o back já cria a sessão (cookie).
// user null: o e-mail já estava confirmado, e o back não cria outra sessão.
export const verifyEmail = (token: string) =>
  api<{ status: boolean; user: SessionUser | null }>(
    `/api/auth/verify-email?token=${encodeURIComponent(token)}`,
  )

// Manda outro link. O back responde igual para qualquer e-mail.
export const sendVerificationEmail = (email: string, returnTo?: string) =>
  api<unknown>('/api/auth/send-verification-email', {
    method: 'POST',
    body: { email, ...(returnTo ? { callbackURL: returnTo } : {}) },
  })

// Também responde igual para qualquer e-mail: ninguém descobre quem tem conta
export const requestPasswordReset = (email: string) =>
  api<unknown>('/api/auth/request-password-reset', {
    method: 'POST',
    body: { email },
  })

export const resetPassword = (input: { token: string; newPassword: string }) =>
  api<unknown>('/api/auth/reset-password', { method: 'POST', body: input })
