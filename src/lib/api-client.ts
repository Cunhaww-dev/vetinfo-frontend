import { errorMessage } from '@/lib/error-messages'

// O Vite repassa tudo que começa com /backend para a API (porta 3334).
const BASE_URL = '/backend'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT'
  body?: unknown
}

export const api = async <T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> => {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    // Manda o cookie da sessão do better-auth em toda chamada
    credentials: 'include',
    headers:
      body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  // Algumas respostas não têm corpo, por isso o catch
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const code: string = data?.code ?? 'UNKNOWN_ERROR'
    throw new ApiError(response.status, code, errorMessage(code))
  }

  return data as T
}
