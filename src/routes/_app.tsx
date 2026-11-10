import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppSidebar } from '@/components/layout/app-sidebar'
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

function AppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        {/* O SidebarInset já é o <main> da página */}
        <SidebarInset className="bg-background">
          <header className="bg-card sticky top-0 z-10 flex h-14 items-center border-b px-4 md:hidden">
            <SidebarTrigger />
          </header>
          <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-7">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
