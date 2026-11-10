import type { QueryClient } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from '@tanstack/react-router'
import { LoadingBar } from '@/components/loading-bar'
import { Toaster } from '@/components/ui/sonner'

// O queryClient entra no contexto para as rotas carregarem dados no beforeLoad
interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // Título padrão. A rota filha que tem `head` troca por um mais específico.
  head: () => ({ meta: [{ title: 'VetInfo' }] }),
  component: () => (
    <>
      <HeadContent />
      <LoadingBar />
      <Outlet />
      {/* Embaixo, para não cobrir os botões do topo das telas */}
      <Toaster position="bottom-right" />
    </>
  ),
})
