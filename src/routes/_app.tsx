import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { HeaderBreadcrumb } from '@/components/layout/breadcrumbs'
import { GlobalSearch } from '@/components/layout/global-search'
import { MobileNav } from '@/components/layout/mobile-nav'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { sessionQuery } from '@/features/auth/hooks'

// O "_" no nome deixa a rota sem URL própria. Ela só embrulha as telas
// logadas com a sidebar e confere a sessão antes de abrir qualquer uma.
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
  },
  component: AppLayout,
})

// Fechada, a sidebar tem 64px: ícone de 40px com 12px de cada lado
const sidebarStyle = { '--sidebar-width-icon': '4rem' } as CSSProperties

function AppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider style={sidebarStyle}>
        <AppSidebar />
        {/* O SidebarInset já é o <main> da página */}
        <SidebarInset className="bg-background">
          {/* Botão de abrir e fechar a sidebar (ou Ctrl+B) e o caminho da tela */}
          <header className="bg-background/85 sticky top-0 z-10 flex h-14 items-center gap-3 border-b px-4 backdrop-blur md:px-6 print:hidden">
            <SidebarTrigger className="text-muted-foreground -ml-1" />
            <Separator orientation="vertical" className="h-4!" />
            <div className="min-w-0 flex-1">
              <HeaderBreadcrumb />
            </div>
            <GlobalSearch />
          </header>
          {/* pb-24 no celular: o conteúdo não fica embaixo do menu de baixo */}
          <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-24 md:px-8 md:py-7 print:p-0">
            <Outlet />
          </div>
          <MobileNav />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
