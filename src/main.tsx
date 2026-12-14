import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from '@/components/not-found'
import { RouteError } from '@/components/route-error'
import { queryClient } from '@/lib/query-client'
import { watchSessionUser } from '@/lib/session-sync'
import { routeTree } from './routeTree.gen'
import './index.css'

// A 1ª versão do "Atendidos há pouco" (PR #12) guardava nomes de pacientes
// no localStorage. Agora a lista vem do backend, e estas chaves velhas saem.
// Dá para apagar este bloco depois do MVP.
try {
  Object.keys(localStorage)
    .filter((key) => key.startsWith('vetinfo:recent-patients:'))
    .forEach((key) => localStorage.removeItem(key))
} catch {
  // Sem acesso ao localStorage (aba anônima): não tem nada para limpar
}

// Outra aba entrou com outra conta: esta aba recarrega com a conta nova
watchSessionUser()

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: NotFound,
})

// Liga os tipos das rotas ao router: o <Link to="..."> só aceita rota que existe
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
