import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useResetPassword } from '../hooks'

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'A senha precisa de pelo menos 8 caracteres.'),
    confirm: z.string(),
  })
  .refine((values) => values.newPassword === values.confirm, {
    path: ['confirm'],
    message: 'As 2 senhas não são iguais.',
  })

type ResetValues = z.infer<typeof resetSchema>

// O token vem do link do e-mail. Trocou a senha: as outras sessões caem,
// e a pessoa entra de novo com a senha nova.
export const ResetPasswordForm = ({ token }: { token: string }) => {
  const reset = useResetPassword()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: '', confirm: '' },
  })

  const submit = ({ newPassword }: ResetValues) =>
    reset.mutate(
      { token, newPassword },
      {
        onSuccess: () => {
          toast.success('Senha trocada', {
            description: 'Entre com a senha nova.',
          })
          navigate({ to: '/login' })
        },
      },
    )

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <FormField
        label="Senha nova"
        htmlFor="newPassword"
        error={errors.newPassword?.message}
        hint="Pelo menos 8 caracteres."
      >
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.newPassword}
          {...register('newPassword')}
        />
      </FormField>
      <FormField
        label="Repita a senha nova"
        htmlFor="confirm"
        error={errors.confirm?.message}
      >
        <Input
          id="confirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirm}
          {...register('confirm')}
        />
      </FormField>

      {reset.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {reset.error.message}{' '}
          <Link to="/forgot-password" className="font-semibold underline">
            Pedir outro link
          </Link>
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-2"
        disabled={reset.isPending}
      >
        {reset.isPending && <Loader2 className="animate-spin" />}
        Trocar a senha
      </Button>
    </form>
  )
}
