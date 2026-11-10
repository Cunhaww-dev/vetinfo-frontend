import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'

// O queryClient entra no contexto para as rotas carregarem dados no beforeLoad
interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <Outlet />
      {/* Embaixo, para não cobrir os botões do topo das telas */}
      <Toaster position="bottom-right" />
    </>
  ),
})
