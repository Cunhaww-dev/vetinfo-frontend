import { createFileRoute, Link, redirect } from '@tanstack/react-router'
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
      {/* O tutor recebe um código do vet e não tem conta */}
      <p className="text-muted-foreground mt-8 border-t pt-6 text-center text-sm">
        Recebeu um código do veterinário?{' '}
        <Link to="/s" className="text-brand-600 font-semibold hover:underline">
          Abrir prontuário
        </Link>
      </p>
    </AuthLayout>
  ),
})
