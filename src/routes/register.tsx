import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { RegisterForm } from '@/features/auth/components/register-form'
import { sessionQuery } from '@/features/auth/hooks'

export const Route = createFileRoute('/register')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (user) throw redirect({ to: '/' })
  },
  component: () => (
    <AuthLayout
      title="Criar conta"
      description="Seu prontuário pessoal, para veterinários e estudantes."
    >
      <RegisterForm />
    </AuthLayout>
  ),
})
