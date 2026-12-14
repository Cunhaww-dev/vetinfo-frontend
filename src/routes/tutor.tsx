import { useQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useLocation,
} from '@tanstack/react-router'
import { HeartHandshake, KeyRound, LogOut, PawPrint } from 'lucide-react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { sessionQuery, useCurrentUser, useSignOut } from '@/features/auth/hooks'
import { receivedRequestsQuery } from '@/features/access-requests/hooks'
import { getPendingInvite } from '@/features/invites/pending-invite'

// A área do tutor: sem a sidebar da clínica. Só a conta de tutor entra.
export const Route = createFileRoute('/tutor')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
    if (!user.typeConfirmedAt) throw redirect({ to: '/welcome' })
    const invite = getPendingInvite()
    if (invite)
      throw redirect({ to: '/convite/$code', params: { code: invite.code } })
    if (user.type !== 'guardian') throw redirect({ to: '/' })
  },
  component: TutorLayout,
})

// O menu do tutor. O link ativo fica verde.
const navClass =
  'text-muted-foreground hover:bg-muted hover:text-foreground data-[status=active]:bg-brand-100 data-[status=active]:text-brand-700 flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors'

function TutorLayout() {
  const user = useCurrentUser()
  const signOut = useSignOut()
  // O número de pedidos sem resposta aparece no menu
  const { data: requests } = useQuery(receivedRequestsQuery)
  const pending = requests?.length ?? 0
  const onRequests = useLocation().pathname.startsWith('/tutor/pedidos')

  return (
    <div className="bg-background min-h-svh">
      <header className="bg-card/90 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 md:px-6">
          <Link to="/tutor" aria-label="Meus pets">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-2">
            {/* O selo deixa claro que esta é a conta de tutor */}
            <span className="bg-brand-50 text-brand-700 hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:flex">
              <HeartHandshake className="size-3.5" />
              Conta de tutor · {user.name.split(' ')[0]}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
            >
              <LogOut />
              Sair
            </Button>
          </div>
        </div>
        <nav
          aria-label="Menu do tutor"
          className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-4 pb-2 md:px-6"
        >
          <Link
            to="/tutor"
            // Na tela de pedidos, só o /tutor exato acende. Nos pets, acende.
            activeOptions={{ exact: onRequests }}
            className={navClass}
          >
            <PawPrint className="size-4" />
            Meus pets
          </Link>
          <Link to="/tutor/pedidos" className={navClass}>
            <KeyRound className="size-4" />
            Pedidos de acesso
            {pending > 0 && (
              <span className="bg-error flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white">
                {pending}
              </span>
            )}
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <Outlet />
      </main>
    </div>
  )
}
