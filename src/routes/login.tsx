import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { LoginForm } from '@/features/auth/components/login-form'
import { sessionQuery } from '@/features/auth/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/login')({
  // Quem já está logado vai direto para o início
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (user) throw redirect({ to: '/' })
  },
  head: () => pageTitle('Entrar'),
  component: () => (
    <AuthLayout
      title="Entrar"
      description="Acesse seus pacientes e atendimentos."
    >
      <LoginForm />
    </AuthLayout>
  ),
})
