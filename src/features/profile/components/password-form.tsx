import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useChangePassword, useLoginMethods } from '../hooks'
import { CreatePasswordForm } from './create-password-form'

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual.'),
    newPassword: z
      .string()
      .min(8, 'A senha nova precisa de pelo menos 8 caracteres.'),
    confirm: z.string(),
  })
  .refine((values) => values.newPassword === values.confirm, {
    path: ['confirm'],
    message: 'As 2 senhas não são iguais.',
  })

type PasswordValues = z.infer<typeof passwordSchema>

// A aba "Segurança". Quem entrou pelo Google e não tem senha cria a primeira.
export const PasswordForm = () => {
  const methods = useLoginMethods()
  return methods.includes('credential') ? (
    <ChangePasswordForm />
  ) : (
    <CreatePasswordForm />
  )
}

// Trocar a senha. Os outros aparelhos saem da conta.
const ChangePasswordForm = () => {
  const changePassword = useChangePassword()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  })

  const submit = ({ currentPassword, newPassword }: PasswordValues) =>
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast.success('Senha trocada')
          reset()
        },
      },
    )

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="bg-card shadow-card animate-rise grid gap-5 rounded-2xl p-5 md:grid-cols-3 md:p-6"
    >
      <div className="md:col-span-3">
        <h2 className="text-base font-bold">Trocar a senha</h2>
        <p className="text-muted-foreground mt-1 text-[13px]">
          Depois da troca, os outros aparelhos saem da sua conta.
        </p>
      </div>
      <FormField
        label="Senha atual"
        htmlFor="currentPassword"
        required
        error={errors.currentPassword?.message}
      >
        <Input
          id="currentPassword"
          type="password"
          autoComplete="current-password"
          {...register('currentPassword')}
        />
      </FormField>
      <FormField
        label="Senha nova"
        htmlFor="newPassword"
        required
        error={errors.newPassword?.message}
        hint="Pelo menos 8 caracteres."
      >
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          {...register('newPassword')}
        />
      </FormField>
      <FormField
        label="Repita a senha nova"
        htmlFor="confirm"
        required
        error={errors.confirm?.message}
      >
        <Input
          id="confirm"
          type="password"
          autoComplete="new-password"
          {...register('confirm')}
        />
      </FormField>

      {changePassword.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px] md:col-span-3"
          role="alert"
        >
          {changePassword.error.message}
        </p>
      )}

      <div className="flex justify-end md:col-span-3">
        <Button type="submit" size="lg" disabled={changePassword.isPending}>
          {changePassword.isPending && <Loader2 className="animate-spin" />}
          Trocar a senha
        </Button>
      </div>
    </form>
  )
}
