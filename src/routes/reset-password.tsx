import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form'
import { pageTitle } from '@/lib/page-title'

// O link do e-mail abre aqui com ?token=
export const Route = createFileRoute('/reset-password')({
  validateSearch: (search): { token?: string } =>
    typeof search.token === 'string' ? { token: search.token } : {},
  head: () => pageTitle('Trocar a senha'),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token } = Route.useSearch()

  if (!token)
    return (
      <AuthLayout
        title="Link incompleto"
        description="Abra o link do e-mail de novo, ou peça outro."
      >
        <Button asChild size="lg">
          <Link to="/forgot-password">Pedir outro link</Link>
        </Button>
      </AuthLayout>
    )

  return (
    <AuthLayout
      title="Escolha a senha nova"
      description="Depois de trocar, você entra de novo com a senha nova em todos os aparelhos."
    >
      <ResetPasswordForm token={token} />
    </AuthLayout>
  )
}
