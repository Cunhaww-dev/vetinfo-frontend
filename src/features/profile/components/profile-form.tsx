import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Lock } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Combobox } from '@/components/combobox'
import { MultiCombobox } from '@/components/multi-combobox'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { formatCrmv } from '@/features/auth/crmv'
import { emptyToNull, onlyDigits } from '@/lib/format'
import { maskPhone, withMask } from '@/lib/masks'
import { STATES } from '@/lib/states'
import type { User } from '@/types/models'
import { useUpdateProfile } from '../hooks'
import { MAX_SPECIALTIES, SPECIALTIES } from '../specialties'

const BIO_MAX = 500

const profileSchema = z.object({
  name: z.string().trim().min(3, 'O nome precisa de pelo menos 3 letras.'),
  phone: z
    .string()
    .refine(
      (value) => !value || [10, 11].includes(onlyDigits(value).length),
      'Informe o DDD e o número.',
    ),
  clinic: z.string().max(100, 'No máximo 100 caracteres.'),
  specialties: z
    .array(z.string())
    .max(MAX_SPECIALTIES, `Escolha até ${MAX_SPECIALTIES} áreas.`),
  city: z.string().max(80, 'No máximo 80 caracteres.'),
  state: z.string(),
  bio: z.string().max(BIO_MAX, `No máximo ${BIO_MAX} caracteres.`),
})

type ProfileValues = z.infer<typeof profileSchema>

const cardClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

// Um campo que o vet vê, mas não muda. O cadeado e a dica explicam o porquê.
const LockedField = ({
  id,
  label,
  value,
  hint,
}: {
  id: string
  label: string
  value: string
  hint: string
}) => (
  <FormField label={label} htmlFor={id} hint={hint}>
    <div className="relative">
      <Input id={id} value={value} readOnly disabled className="pr-9" />
      <Lock className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  </FormField>
)

// A aba "Editar dados": os campos ocupam a largura da capa. A foto muda
// na própria capa. O e-mail e o CRMV aparecem travados: o vet vê, mas não muda.
export const ProfileForm = ({ user }: { user: User }) => {
  const updateProfile = useUpdateProfile()
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ? maskPhone(user.phone) : '',
      clinic: user.clinic ?? '',
      specialties: user.specialties,
      city: user.city ?? '',
      state: user.state ?? '',
      bio: user.bio ?? '',
    },
  })

  const submit = (values: ProfileValues) =>
    updateProfile.mutate(
      {
        name: values.name.trim(),
        phone: emptyToNull(onlyDigits(values.phone)),
        clinic: emptyToNull(values.clinic),
        specialties: values.specialties,
        city: emptyToNull(values.city),
        state: emptyToNull(values.state),
        bio: emptyToNull(values.bio),
      },
      {
        onSuccess: () => {
          toast.success('Perfil salvo')
          // O form passa a comparar com o que acabou de salvar
          reset(values)
        },
      },
    )

  const bioLength = watch('bio').length

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className={`${cardClass} animate-rise grid gap-5 sm:grid-cols-2 lg:grid-cols-4`}
    >
      <div className="sm:col-span-2">
        <FormField
          label="Nome"
          htmlFor="name"
          required
          error={errors.name?.message}
        >
          <Input id="name" autoComplete="name" {...register('name')} />
        </FormField>
      </div>
      <div className="sm:col-span-2">
        <LockedField
          id="email"
          label="E-mail"
          value={user.email}
          hint="A troca de e-mail chega junto com a confirmação por e-mail."
        />
      </div>
      {user.crmv ? (
        <LockedField
          id="crmv"
          label="CRMV"
          value={formatCrmv(user.crmv)}
          hint="Depois de validado, o CRMV não muda."
        />
      ) : (
        <LockedField
          id="crmv"
          label="CRMV"
          value="Estudante"
          hint='Para ativar, use "Ativar CRMV" no menu da sua conta.'
        />
      )}
      <FormField label="Telefone" htmlFor="phone" error={errors.phone?.message}>
        <Input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="(21) 99999-0000"
          {...withMask(register('phone'), maskPhone)}
        />
      </FormField>
      <div className="lg:col-span-2">
        <FormField
          label="Áreas de atuação"
          htmlFor="specialties"
          error={errors.specialties?.message}
          hint={`Até ${MAX_SPECIALTIES}. Mais para frente, os tutores vão achar vets por área.`}
        >
          <Controller
            control={control}
            name="specialties"
            render={({ field }) => (
              <MultiCombobox
                id="specialties"
                value={field.value}
                onChange={field.onChange}
                options={SPECIALTIES}
                max={MAX_SPECIALTIES}
                placeholder="Escolha as áreas"
                searchPlaceholder="Buscar área"
              />
            )}
          />
        </FormField>
      </div>
      <div className="sm:col-span-2">
        <FormField
          label="Clínica ou hospital"
          htmlFor="clinic"
          error={errors.clinic?.message}
        >
          <Input
            id="clinic"
            autoComplete="organization"
            {...register('clinic')}
          />
        </FormField>
      </div>
      <div>
        <FormField label="Cidade" htmlFor="city" error={errors.city?.message}>
          <Input
            id="city"
            autoComplete="address-level2"
            {...register('city')}
          />
        </FormField>
      </div>
      <FormField label="UF" htmlFor="state">
        <Controller
          control={control}
          name="state"
          render={({ field }) => (
            <Combobox
              id="state"
              value={field.value}
              onChange={field.onChange}
              options={STATES.map((state) => ({
                value: state,
                label: state,
              }))}
              placeholder="UF"
              searchPlaceholder="Buscar UF"
            />
          )}
        />
      </FormField>
      <div className="sm:col-span-2 lg:col-span-4">
        <FormField
          label="Sobre você"
          htmlFor="bio"
          error={errors.bio?.message}
          hint={`${bioLength}/${BIO_MAX}`}
        >
          <Textarea
            id="bio"
            rows={4}
            placeholder="Conte um pouco da sua formação e do seu trabalho."
            {...register('bio')}
          />
        </FormField>
      </div>

      {updateProfile.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px] sm:col-span-2 lg:col-span-4"
          role="alert"
        >
          {updateProfile.error.message}
        </p>
      )}

      <div className="flex justify-end sm:col-span-2 lg:col-span-4">
        <Button
          type="submit"
          size="lg"
          disabled={!isDirty || updateProfile.isPending}
        >
          {updateProfile.isPending && <Loader2 className="animate-spin" />}
          Salvar alterações
        </Button>
      </div>
    </form>
  )
}
