import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import {
  GoogleButton,
  OrDivider,
} from '@/features/auth/components/google-button'
import { LoginForm } from '@/features/auth/components/login-form'
import { sessionQuery } from '@/features/auth/hooks'
import { getLastLoginMethod } from '@/features/auth/last-login-method'
import { pageTitle } from '@/lib/page-title'

// Os erros que o better-auth manda na volta do Google (?error=)
const GOOGLE_ERRORS: Record<string, string> = {
  // A conta com senha ainda não tem o e-mail verificado: a lib não junta as duas
  account_not_linked:
    'Já existe uma conta com este e-mail. Entre com a sua senha.',
  access_denied: 'Você cancelou o login com o Google.',
}

export const Route = createFileRoute('/login')({
  // O Google volta com ?error= quando algo dá errado (a pessoa cancelou, por exemplo)
  validateSearch: (search): { error?: string } =>
    typeof search.error === 'string' ? { error: search.error } : {},
  // Quem já está logado vai direto para o início
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(sessionQuery)
    if (user) throw redirect({ to: '/' })
  },
  head: () => pageTitle('Entrar'),
  component: LoginPage,
})

function LoginPage() {
  const { error } = Route.useSearch()
  const lastUsed = getLastLoginMethod()

  return (
    <AuthLayout
      title="Entrar"
      description="Acesse seus pacientes e atendimentos."
    >
      <div className="flex flex-col gap-5">
        {error && (
          <p
            className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
            role="alert"
          >
            {GOOGLE_ERRORS[error] ??
              'Não deu para entrar com o Google. Tente de novo.'}
          </p>
        )}
        <GoogleButton
          label="Entrar com Google"
          lastUsed={lastUsed === 'google'}
        />
        <OrDivider />
        <LoginForm lastUsed={lastUsed === 'email'} />
      </div>
      {/* O tutor recebe um código do vet e não tem conta */}
      <p className="text-muted-foreground mt-8 border-t pt-6 text-center text-sm">
        Recebeu um código do veterinário?{' '}
        <Link to="/s" className="text-brand-600 font-semibold hover:underline">
          Abrir prontuário
        </Link>
      </p>
    </AuthLayout>
  )
}
