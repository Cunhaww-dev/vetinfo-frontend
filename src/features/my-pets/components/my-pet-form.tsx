import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { ChoiceGroup } from '@/components/choice-group'
import { Combobox } from '@/components/combobox'
import { DatePicker } from '@/components/date-picker'
import { FormField } from '@/components/form-field'
import { SpeciesIcon } from '@/components/species-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { emptyToNull, todayIso } from '@/lib/format'
import type { Catalog } from '@/types/models'
import type { MyPetInput } from '../api'
import { PhotoPicker } from '@/components/photo-picker'

const schema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do pet.').max(60),
  speciesId: z.string().min(1, 'Escolha a espécie.'),
  breedId: z.string().min(1, 'Escolha a raça.'),
  sex: z.enum(['male', 'female'], { error: 'Escolha o sexo.' }),
  neutered: z.enum(['yes', 'no']),
  birthDate: z
    .string()
    .min(1, 'Informe a data de nascimento.')
    .refine((value) => value <= todayIso(), 'A data não pode estar no futuro.'),
  coatColor: z.string().max(60),
})

type Values = z.infer<typeof schema>

interface MyPetFormProps {
  catalog: Catalog
  isPending: boolean
  error: Error | null
  onSubmit: (input: MyPetInput, photo: File | null) => void
  onCancel: () => void
}

// O tutor cadastra o básico. O microchip e o resto o vet completa na clínica.
export const MyPetForm = ({
  catalog,
  isPending,
  error,
  onSubmit,
  onCancel,
}: MyPetFormProps) => {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { neutered: 'no', coatColor: '' },
  })
  const [photo, setPhoto] = useState<File | null>(null)
  const speciesId = watch('speciesId')
  const breeds =
    catalog.species.find((species) => species.id === speciesId)?.breeds ?? []

  return (
    <form
      noValidate
      className="bg-card shadow-card flex flex-col gap-5 rounded-2xl p-5 md:p-6"
      onSubmit={handleSubmit((values) =>
        onSubmit(
          {
            name: values.name.trim(),
            breedId: values.breedId,
            sex: values.sex,
            neutered: values.neutered === 'yes',
            birthDate: values.birthDate,
            coatColor: emptyToNull(values.coatColor),
          },
          photo,
        ),
      )}
    >
      <PhotoPicker file={photo} onChange={setPhoto} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <FormField
            label="Nome"
            htmlFor="name"
            required
            error={errors.name?.message}
          >
            <Input id="name" autoComplete="off" {...register('name')} />
          </FormField>
        </div>

        <FormField
          label="Espécie"
          htmlFor="speciesId"
          required
          error={errors.speciesId?.message}
        >
          <Controller
            control={control}
            name="speciesId"
            render={({ field }) => (
              <Combobox
                id="speciesId"
                value={field.value ?? ''}
                onChange={(value) => {
                  field.onChange(value)
                  if (value !== field.value) setValue('breedId', '')
                }}
                options={catalog.species.map((species) => ({
                  value: species.id,
                  label: species.name,
                  icon: (
                    <SpeciesIcon
                      species={species.name}
                      className="text-muted-foreground size-4 shrink-0"
                    />
                  ),
                }))}
                placeholder="Escolha a espécie"
                invalid={!!errors.speciesId}
              />
            )}
          />
        </FormField>

        <FormField
          label="Raça"
          htmlFor="breedId"
          required
          error={errors.breedId?.message}
          hint={speciesId ? 'SRD: sem raça definida.' : undefined}
        >
          <Controller
            control={control}
            name="breedId"
            render={({ field }) => (
              <Combobox
                id="breedId"
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled={!speciesId}
                options={breeds.map((breed) => ({
                  value: breed.id,
                  label: breed.name,
                }))}
                placeholder={
                  speciesId ? 'Escolha a raça' : 'Escolha a espécie antes'
                }
                emptyText="Raça não encontrada. Use SRD."
                invalid={!!errors.breedId}
              />
            )}
          />
        </FormField>

        <FormField
          label="Sexo"
          htmlFor="sex"
          required
          error={errors.sex?.message}
        >
          <ChoiceGroup
            id="sex"
            label="Sexo"
            options={[
              { value: 'male', label: 'Macho' },
              { value: 'female', label: 'Fêmea' },
            ]}
            invalid={!!errors.sex}
            field={register('sex')}
          />
        </FormField>

        <FormField label="Castrado" htmlFor="neutered">
          <ChoiceGroup
            id="neutered"
            label="Castrado"
            options={[
              { value: 'yes', label: 'Sim' },
              { value: 'no', label: 'Não' },
            ]}
            field={register('neutered')}
          />
        </FormField>

        <FormField
          label="Data de nascimento"
          htmlFor="birthDate"
          required
          error={errors.birthDate?.message}
          hint="Se não souber o dia, use uma data aproximada."
        >
          <Controller
            control={control}
            name="birthDate"
            render={({ field }) => (
              <DatePicker
                id="birthDate"
                value={field.value ?? ''}
                onChange={field.onChange}
                fromYear={1990}
                invalid={!!errors.birthDate}
              />
            )}
          />
        </FormField>

        <FormField label="Pelagem" htmlFor="coatColor" hint="Opcional.">
          <Input
            id="coatColor"
            placeholder="Caramelo, tricolor, preto e branco"
            {...register('coatColor')}
          />
        </FormField>
      </div>

      {error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {error.message}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Cadastrar pet
        </Button>
      </div>
    </form>
  )
}
