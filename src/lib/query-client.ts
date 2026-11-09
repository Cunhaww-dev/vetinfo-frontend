import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-client'

// Se a sessão expirar no meio do uso, qualquer chamada volta 401.
// Aí o cache é limpo e o usuário volta para o login.
const handleUnauthorized = (error: Error) => {
  if (error instanceof ApiError && error.code === 'UNAUTHORIZED') {
    queryClient.clear()
    window.location.assign('/login')
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleUnauthorized }),
  mutationCache: new MutationCache({ onError: handleUnauthorized }),
  defaultOptions: {
    queries: {
      // Dado de prontuário muda pouco: 30 segundos sem buscar de novo
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
