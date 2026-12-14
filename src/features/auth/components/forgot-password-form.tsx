import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2, MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRequestPasswordReset } from '../hooks'

const forgotSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
})

type ForgotValues = z.infer<typeof forgotSchema>

// A resposta é a mesma com ou sem conta: a tela nunca diz se o e-mail existe
export const ForgotPasswordForm = () => {
  const request = useRequestPasswordReset()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) })

  if (request.isSuccess)
    return (
      <div className="flex flex-col gap-5">
        <div className="bg-brand-50 border-brand-200 flex items-start gap-3 rounded-xl border p-4">
          <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-lg">
            <MailCheck className="size-5" />
          </span>
          <div className="text-sm">
            <p className="font-bold">Confira o seu e-mail</p>
            <p className="text-muted-foreground mt-1 text-[13px]">
              Se <strong className="break-all">{getValues('email')}</strong>{' '}
              tiver conta no VetInfo, mandamos um link para trocar a senha. Ele
              vale 1 hora. Se não aparecer, olhe a pasta de spam.
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link to="/login">Voltar para o login</Link>
        </Button>
      </div>
    )

  return (
    <form
      onSubmit={handleSubmit(({ email }) => request.mutate(email.trim()))}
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

      {request.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {request.error.message}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-2"
        disabled={request.isPending}
      >
        {request.isPending && <Loader2 className="animate-spin" />}
        Mandar o link
      </Button>

      <p className="text-muted-foreground text-center text-[13px]">
        Lembrou a senha?{' '}
        <Link
          to="/login"
          className="text-brand-600 font-semibold hover:underline"
        >
          Entre aqui
        </Link>
      </p>
    </form>
  )
}
