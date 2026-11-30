import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Loader2, Lock, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Combobox } from '@/components/combobox'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { formatCrmv } from '@/features/auth/crmv'
import { checkFile } from '@/lib/files'
import { emptyToNull, onlyDigits } from '@/lib/format'
import { maskPhone, withMask } from '@/lib/masks'
import { STATES } from '@/lib/states'
import type { User } from '@/types/models'
import { useChangeProfilePhoto, useUpdateProfile } from '../hooks'
import { UserAvatar } from './user-avatar'

// O mesmo limite e os mesmos tipos do back
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MAX_MB = 5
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
  specialty: z.string().max(80, 'No máximo 80 caracteres.'),
  city: z.string().max(80, 'No máximo 80 caracteres.'),
  state: z.string(),
  bio: z.string().max(BIO_MAX, `No máximo ${BIO_MAX} caracteres.`),
})

type ProfileValues = z.infer<typeof profileSchema>

const cardClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

// A foto: o círculo tracejado do Minimals. O clique escolhe a imagem.
const PhotoCard = ({ user }: { user: User }) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const changePhoto = useChangeProfilePhoto()

  const send = (file: File | null) => {
    if (file) {
      const error = checkFile(file, PHOTO_MAX_MB, PHOTO_TYPES)
      if (error) return toast.error(error)
    }
    changePhoto.mutate(file, {
      onSuccess: () => toast.success(file ? 'Foto salva' : 'Foto removida'),
      onError: (failure) => toast.error(failure.message),
    })
  }

  return (
    <section className={`${cardClass} flex flex-col items-center text-center`}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={changePhoto.isPending}
        aria-label={user.photoUrl ? 'Trocar a foto' : 'Enviar uma foto'}
        className="group focus-visible:ring-ring/50 relative rounded-full border border-dashed p-2 outline-none focus-visible:ring-3"
      >
        <UserAvatar user={user} className="size-32 text-3xl" />
        {/* Ao passar o mouse, a câmera cobre a foto */}
        <span className="bg-foreground/55 absolute inset-2 flex flex-col items-center justify-center gap-1 rounded-full text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:opacity-100">
          {changePhoto.isPending ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <>
              <Camera className="size-6" />
              {user.photoUrl ? 'Trocar foto' : 'Enviar foto'}
            </>
          )}
        </span>
      </button>
      <p className="text-muted-foreground mt-4 text-xs">
        JPEG, PNG ou WEBP, até {PHOTO_MAX_MB} MB
      </p>
      {user.photoUrl && (
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive mt-3"
          disabled={changePhoto.isPending}
          onClick={() => send(null)}
        >
          <Trash2 />
          Remover foto
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          send(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />
    </section>
  )
}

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

// A aba "Editar dados": a foto na esquerda e os campos na direita.
// O e-mail e o CRMV aparecem travados: o vet vê, mas não muda.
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
      specialty: user.specialty ?? '',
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
        specialty: emptyToNull(values.specialty),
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
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <PhotoCard user={user} />
      </div>

      <form
        onSubmit={handleSubmit(submit)}
        noValidate
        className={`${cardClass} grid gap-5 sm:grid-cols-2`}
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
        <LockedField
          id="email"
          label="E-mail"
          value={user.email}
          hint="A troca de e-mail chega junto com a confirmação por e-mail."
        />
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
        <FormField
          label="Telefone"
          htmlFor="phone"
          error={errors.phone?.message}
        >
          <Input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="(21) 99999-0000"
            {...withMask(register('phone'), maskPhone)}
          />
        </FormField>
        <FormField
          label="Área de atuação"
          htmlFor="specialty"
          error={errors.specialty?.message}
        >
          <Input
            id="specialty"
            placeholder="Ex.: clínica de pequenos animais"
            {...register('specialty')}
          />
        </FormField>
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
        <FormField label="Cidade" htmlFor="city" error={errors.city?.message}>
          <Input
            id="city"
            autoComplete="address-level2"
            {...register('city')}
          />
        </FormField>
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
        <div className="sm:col-span-2">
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
            className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px] sm:col-span-2"
            role="alert"
          >
            {updateProfile.error.message}
          </p>
        )}

        <div className="flex justify-end sm:col-span-2">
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
    </div>
  )
}
