import { createFileRoute, redirect } from '@tanstack/react-router'
import { toast } from 'sonner'
import { verifyEmail } from '@/features/auth/api'
import { AuthLayout } from '@/features/auth/components/auth-layout'
import {
  CheckEmail,
  ResendVerificationForm,
} from '@/features/auth/components/check-email'
import { sessionQuery } from '@/features/auth/hooks'
import { safeNextPath } from '@/features/auth/next-path'
import { ApiError } from '@/lib/api-client'
import { pageTitle } from '@/lib/page-title'

interface VerifySearch {
  token?: string
  email?: string
  next?: string
}

// 2 jeitos de chegar aqui:
// - depois do cadastro (?email=): "Confira o seu e-mail"
// - pelo link do e-mail (?token=): confirma, entra e vai para o "next"
export const Route = createFileRoute('/verify-email')({
  validateSearch: (search): VerifySearch => ({
    ...(typeof search.token === 'string' ? { token: search.token } : {}),
    ...(typeof search.email === 'string' ? { email: search.email } : {}),
    ...(safeNextPath(search.next) ? { next: safeNextPath(search.next) } : {}),
  }),
  loaderDeps: ({ search }) => ({ token: search.token, next: search.next }),
  loader: async ({ context: { queryClient }, deps: { token, next } }) => {
    if (!token) return { error: null }
    try {
      const { user } = await verifyEmail(token)
      // O "sem sessão" do cache ficou velho: o back pode ter criado a sessão
      queryClient.removeQueries({ queryKey: ['session'] })
      // user null: o e-mail já estava confirmado e o back não criou sessão.
      // O loader pode rodar 2 vezes com o mesmo link: se a sessão da 1ª vez
      // existe, segue para o "next" do mesmo jeito.
      if (!user && !(await queryClient.fetchQuery(sessionQuery))) {
        toast.info('Seu e-mail já está confirmado. Entre com a senha.', {
          id: 'email-verified',
        })
        throw redirect({ to: '/login' })
      }
      toast.success('E-mail confirmado', { id: 'email-verified' })
      throw redirect({ href: next ?? '/' })
    } catch (error) {
      if (error instanceof ApiError) return { error }
      throw error
    }
  },
  head: () => pageTitle('Confirmar e-mail'),
  component: VerifyEmailPage,
})

function VerifyEmailPage() {
  const { email, next } = Route.useSearch()
  const { error } = Route.useLoaderData()

  if (error)
    return (
      <AuthLayout
        title="Este link não vale mais"
        description={
          error.code === 'TOKEN_EXPIRED'
            ? 'O link venceu: ele vale 1 hora. Digite o seu e-mail para receber outro.'
            : 'O link está incompleto ou errado. Digite o seu e-mail para receber outro.'
        }
      >
        <ResendVerificationForm next={next} />
      </AuthLayout>
    )

  if (!email)
    return (
      <AuthLayout
        title="Confirme o seu e-mail"
        description="Digite o e-mail da sua conta para receber o link de confirmação."
      >
        <ResendVerificationForm next={next} />
      </AuthLayout>
    )

  return (
    <AuthLayout
      title="Confira o seu e-mail"
      description="Falta só confirmar o e-mail para entrar no VetInfo."
    >
      <CheckEmail email={email} next={next} />
    </AuthLayout>
  )
}
