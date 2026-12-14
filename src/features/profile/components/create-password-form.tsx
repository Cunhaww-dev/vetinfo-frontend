import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSetPassword } from '../hooks'

const createSchema = z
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

type CreateValues = z.infer<typeof createSchema>

// Conta criada pelo Google: não tem senha atual para pedir.
// Depois daqui, a pessoa entra com o Google ou com e-mail e senha.
export const CreatePasswordForm = () => {
  const setPassword = useSetPassword()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { newPassword: '', confirm: '' },
  })

  const submit = ({ newPassword }: CreateValues) =>
    setPassword.mutate(newPassword, {
      onSuccess: () => {
        toast.success('Senha criada', {
          description: 'Agora você também entra com e-mail e senha.',
        })
        reset()
      },
    })

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="bg-card shadow-card animate-rise grid gap-5 rounded-2xl p-5 md:grid-cols-2 md:p-6"
    >
      <div className="md:col-span-2">
        <h2 className="text-base font-bold">Criar uma senha</h2>
        <p className="text-muted-foreground mt-1 text-[13px]">
          Você entrou pelo Google e ainda não tem senha. Com uma senha, você
          também entra com o seu e-mail.
        </p>
      </div>
      <FormField
        label="Senha"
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
        label="Repita a senha"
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

      {setPassword.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px] md:col-span-2"
          role="alert"
        >
          {setPassword.error.message}
        </p>
      )}

      <div className="flex justify-end md:col-span-2">
        <Button type="submit" size="lg" disabled={setPassword.isPending}>
          {setPassword.isPending && <Loader2 className="animate-spin" />}
          Criar senha
        </Button>
      </div>
    </form>
  )
}
