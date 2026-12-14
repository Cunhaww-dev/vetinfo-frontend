import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getPendingInvite } from '@/features/invites/pending-invite'
import { useSignIn } from '../hooks'
import { LastUsedBadge } from './last-used-badge'

const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
})

type LoginValues = z.infer<typeof loginSchema>

export const LoginForm = ({ lastUsed }: { lastUsed?: boolean }) => {
  const signIn = useSignIn()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  return (
    <form
      onSubmit={handleSubmit((values) => {
        // Sem o e-mail confirmado, o back manda um link novo. Ele volta ao convite.
        const invite = getPendingInvite()
        signIn.mutate({
          ...values,
          ...(invite ? { callbackURL: `/convite/${invite.code}` } : {}),
        })
      })}
      className="flex flex-col gap-4"
      noValidate
    >
      <FormField label="E-mail" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          aria-invalid={!!errors.email}
          {...register('email')}
        />
      </FormField>

      <FormField
        label="Senha"
        htmlFor="password"
        error={errors.password?.message}
        action={
          <Link
            to="/forgot-password"
            className="text-brand-600 text-[13px] font-semibold hover:underline"
          >
            Esqueci minha senha
          </Link>
        }
      >
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>

      {signIn.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {signIn.error.message}
        </p>
      )}

      <div className="relative mt-2">
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={signIn.isPending}
        >
          {signIn.isPending && <Loader2 className="animate-spin" />}
          Entrar
        </Button>
        {lastUsed && <LastUsedBadge />}
      </div>

      <p className="text-muted-foreground text-center text-[13px]">
        Ainda não tem conta?{' '}
        <Link
          to="/register"
          className="text-brand-600 font-semibold hover:underline"
        >
          Crie sua conta
        </Link>
      </p>
    </form>
  )
}
