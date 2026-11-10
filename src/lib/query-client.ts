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
      // Dado de prontuário muda pouco: 30 segundos sem buscar de novo.
      // Os loaders das rotas usam fetchQuery, e não ensureQueryData: depois de
      // salvar, a query fica velha (invalidada), e o fetchQuery busca de novo.
      // O ensureQueryData devolvia o dado velho, e o form abria desatualizado.
      staleTime: 30_000,
      // Erro 4xx (não existe, sem permissão) não melhora repetindo.
      // Só repete uma vez quando a API cai (5xx) ou a rede falha.
      retry: (failureCount, error) =>
        failureCount < 1 && !(error instanceof ApiError && error.status < 500),
      refetchOnWindowFocus: false,
    },
  },
})
