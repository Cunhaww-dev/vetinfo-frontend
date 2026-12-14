import { createFileRoute } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/forgot-password')({
  head: () => pageTitle('Esqueci minha senha'),
  component: () => (
    <AuthLayout
      title="Esqueci minha senha"
      description="Digite o e-mail da sua conta. Mandamos um link para você escolher uma senha nova."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  ),
})
