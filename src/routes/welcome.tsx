import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { WelcomeForm } from '@/features/auth/components/welcome-form'
import { sessionQuery } from '@/features/auth/hooks'
import { pageTitle } from '@/lib/page-title'

// Primeiro acesso de quem criou a conta pelo Google: o Google não diz
// se a pessoa é veterinária ou estudante. Acontece uma vez só.
export const Route = createFileRoute('/welcome')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
    if (user.typeConfirmedAt) throw redirect({ to: '/' })
    return { user }
  },
  head: () => pageTitle('Boas-vindas'),
  component: WelcomePage,
})

function WelcomePage() {
  const { user } = Route.useRouteContext()
  const firstName = user.name.split(' ')[0]

  return (
    <AuthLayout
      title={`Boas-vindas, ${firstName}!`}
      description="Falta só uma coisa: conte como você vai usar o VetInfo."
    >
      <WelcomeForm />
    </AuthLayout>
  )
}
