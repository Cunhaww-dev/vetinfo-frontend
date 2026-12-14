import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { HeartHandshake, Loader2 } from 'lucide-react'
import { getPendingInvite } from '@/features/invites/pending-invite'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { maskCrmv, withMask } from '@/lib/masks'
import { CRMV_FORMAT_MESSAGE, isValidCrmv, normalizeCrmv } from '../crmv'
import { useRegister } from '../hooks'

const registerSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe o nome completo.'),
    email: z.email('Informe um e-mail válido.'),
    password: z.string().min(8, 'A senha precisa de pelo menos 8 caracteres.'),
    type: z.enum(['professional', 'student', 'guardian']),
    crmv: z.string(),
  })
  .refine(
    (values) => values.type !== 'professional' || isValidCrmv(values.crmv),
    {
      path: ['crmv'],
      message: CRMV_FORMAT_MESSAGE,
    },
  )

type RegisterValues = z.infer<typeof registerSchema>

const USER_TYPES = [
  { value: 'professional', label: 'Veterinário' },
  { value: 'student', label: 'Estudante' },
  { value: 'guardian', label: 'Sou tutor' },
] as const

export const RegisterForm = () => {
  const registerUser = useRegister()
  // Veio do convite do vet: a conta só pode ser de tutor
  const invite = getPendingInvite()
  const fromInvite = invite?.kind === 'owner'
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { type: fromInvite ? 'guardian' : 'professional', crmv: '' },
  })
  const type = watch('type')

  const onSubmit = (values: RegisterValues) =>
    registerUser.mutate({
      ...values,
      name: values.name.trim(),
      crmv: values.type === 'professional' ? normalizeCrmv(values.crmv) : null,
      // O link do e-mail de confirmação volta para o convite, mesmo em outra aba
      returnTo: invite ? `/convite/${invite.code}` : null,
    })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      {/* O selo deixa claro para o tutor que a conta é de tutor, e não de vet */}
      {type === 'guardian' && (
        <div className="border-brand-200 bg-brand-50 flex items-start gap-3 rounded-xl border p-3.5">
          <span className="bg-brand-100 text-brand-600 flex size-9 shrink-0 items-center justify-center rounded-lg">
            <HeartHandshake className="size-5" />
          </span>
          <div className="text-[13px]">
            <p className="text-brand-700 font-bold">Conta de tutor</p>
            <p className="text-muted-foreground">
              {fromInvite
                ? `Para cuidar do ${invite.petName}: você vê os atendimentos, as vacinas e os remédios, e escolhe quais veterinários têm acesso.`
                : 'Para quem tem pet: veja o histórico do seu pet e escolha quais veterinários têm acesso.'}
            </p>
          </div>
        </div>
      )}

      <div
        className={cn(
          'bg-muted grid grid-cols-3 gap-1 rounded-xl p-1',
          fromInvite && 'hidden',
        )}
        role="radiogroup"
        aria-label="Tipo de conta"
      >
        {USER_TYPES.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={type === option.value}
            onClick={() => setValue('type', option.value)}
            className={cn(
              'text-muted-foreground h-9 rounded-lg text-[13px] font-semibold transition-colors',
              type === option.value && 'bg-card text-foreground shadow-soft',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <FormField
        label="Nome completo"
        htmlFor="name"
        error={errors.name?.message}
      >
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
      </FormField>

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
        hint="Pelo menos 8 caracteres."
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>

      {type === 'professional' ? (
        <FormField label="CRMV" htmlFor="crmv" error={errors.crmv?.message}>
          <Input
            id="crmv"
            placeholder="SP 12345"
            autoCapitalize="characters"
            aria-invalid={!!errors.crmv}
            {...withMask(register('crmv'), maskCrmv)}
          />
        </FormField>
      ) : type === 'student' ? (
        <p className="bg-info-light text-info rounded-lg px-3.5 py-2.5 text-[13px]">
          Quando você se formar, ative o CRMV na mesma conta. Os atendimentos de
          agora continuam marcados como de estudante.
        </p>
      ) : null}

      {registerUser.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {registerUser.error.message}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-2"
        disabled={registerUser.isPending}
      >
        {registerUser.isPending && <Loader2 className="animate-spin" />}
        {type === 'guardian' ? 'Criar conta de tutor' : 'Criar conta'}
      </Button>

      <p className="text-muted-foreground text-center text-[13px]">
        Já tem conta?{' '}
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
