import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useRegister } from '../hooks'

// "sp 12.345" vira "SP12345", o formato que a API aceita
const normalizeCrmv = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '')

// A regra do CRMV também mora no backend (entidade User). Aqui ela só
// avisa antes, para o veterinário não esperar a resposta da API.
const registerSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe o nome completo.'),
    email: z.email('Informe um e-mail válido.'),
    password: z.string().min(8, 'A senha precisa de pelo menos 8 caracteres.'),
    type: z.enum(['professional', 'student']),
    crmv: z.string(),
  })
  .refine(
    (values) =>
      values.type === 'student' ||
      /^[A-Z]{2}\d+$/.test(normalizeCrmv(values.crmv)),
    {
      path: ['crmv'],
      message: 'Informe a UF e o número, por exemplo SP12345.',
    },
  )

type RegisterValues = z.infer<typeof registerSchema>

const USER_TYPES = [
  { value: 'professional', label: 'Veterinário' },
  { value: 'student', label: 'Estudante' },
] as const

export const RegisterForm = () => {
  const registerUser = useRegister()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { type: 'professional', crmv: '' },
  })
  const type = watch('type')

  const onSubmit = (values: RegisterValues) =>
    registerUser.mutate({
      ...values,
      name: values.name.trim(),
      crmv: values.type === 'professional' ? normalizeCrmv(values.crmv) : null,
    })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <div
        className="bg-muted grid grid-cols-2 gap-1 rounded-xl p-1"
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
            placeholder="SP12345"
            aria-invalid={!!errors.crmv}
            {...register('crmv')}
          />
        </FormField>
      ) : (
        <p className="bg-info-light text-info rounded-lg px-3.5 py-2.5 text-[13px]">
          Quando você se formar, ative o CRMV na mesma conta. Os atendimentos de
          agora continuam marcados como de estudante.
        </p>
      )}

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
        Criar conta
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
