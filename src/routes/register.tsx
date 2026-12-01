import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import {
  GoogleButton,
  OrDivider,
} from '@/features/auth/components/google-button'
import { RegisterForm } from '@/features/auth/components/register-form'
import { sessionQuery } from '@/features/auth/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/register')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (user) throw redirect({ to: '/' })
  },
  head: () => pageTitle('Criar conta'),
  component: () => (
    <AuthLayout
      title="Criar conta"
      description="Seu prontuário pessoal, para veterinários e estudantes."
    >
      <div className="flex flex-col gap-5">
        <GoogleButton label="Criar conta com Google" />
        <OrDivider />
        <RegisterForm />
      </div>
    </AuthLayout>
  ),
})
