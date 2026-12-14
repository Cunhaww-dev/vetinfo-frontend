import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { AppSidebar, PawMenuButton } from '@/components/layout/app-sidebar'
import { BackButton } from '@/components/layout/back-button'
import { HeaderBreadcrumb } from '@/components/layout/breadcrumbs'
import { GlobalSearch } from '@/components/layout/global-search'
import { MobileNav } from '@/components/layout/mobile-nav'
import { Notifications } from '@/components/layout/notifications'
import { UserMenu } from '@/components/layout/user-menu'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { sessionQuery } from '@/features/auth/hooks'
import { getPendingInvite } from '@/features/invites/pending-invite'

// O "_" no nome deixa a rota sem URL própria. Ela só embrulha as telas
// logadas com a sidebar e confere a sessão antes de abrir qualquer uma.
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
    // Conta do Google que ainda não escolheu estudante ou profissional
    if (!user.typeConfirmedAt) throw redirect({ to: '/welcome' })
    // Abriu um convite antes de entrar: volta para ele
    const invite = getPendingInvite()
    if (invite)
      throw redirect({ to: '/convite/$code', params: { code: invite.code } })
    // O tutor tem a área dele, sem as telas da clínica
    if (user.type === 'guardian') throw redirect({ to: '/tutor' })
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
          {/* Mesma cor da sidebar, com a borda embaixo alinhada à dela: o topo
              fica separado do conteúdo. Esquerda: voltar e o caminho. Direita: busca,
              avisos e a conta. No celular, a pata abre a gaveta do menu. */}
          <header className="bg-sidebar/90 border-sidebar-border sticky top-0 z-10 flex h-16 items-center gap-2 border-b px-4 backdrop-blur-md md:px-6 print:hidden">
            <PawMenuButton side="bottom" className="-ml-1.5 md:hidden" />
            <BackButton />
            <div className="min-w-0 flex-1">
              <HeaderBreadcrumb />
            </div>
            <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
              <GlobalSearch />
              <Notifications />
              <UserMenu />
            </div>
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
