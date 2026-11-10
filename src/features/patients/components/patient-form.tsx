import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { Controller, useForm, type DefaultValues } from 'react-hook-form'
import { z } from 'zod'
import { ChoiceGroup } from '@/components/choice-group'
import { DatePicker } from '@/components/date-picker'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { emptyToNull, todayIso } from '@/lib/format'
import { maskMicrochip, withMask } from '@/lib/masks'
import type { Catalog, Guardian, Patient } from '@/types/models'
import type { PatientInput } from '../api'

// O Select do Radix não aceita valor vazio. "none" quer dizer "sem tutor".
const NO_GUARDIAN = 'none'

const patientSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do paciente.'),
  // A espécie só serve para filtrar as raças. A API recebe só a raça.
  speciesId: z.string().min(1, 'Escolha a espécie.'),
  breedId: z.string().min(1, 'Escolha a raça.'),
  sex: z.enum(['male', 'female'], { error: 'Escolha o sexo.' }),
  neutered: z.enum(['yes', 'no']),
  birthDate: z
    .string()
    .refine(
      (value) => !value || value <= todayIso(),
      'A data não pode estar no futuro.',
    ),
  coatColor: z.string(),
  microchip: z
    .string()
    .refine(
      (value) => !value || value.length === 15,
      'O microchip tem 15 números.',
    ),
  guardianId: z.string(),
})

type PatientValues = z.infer<typeof patientSchema>

const SEX_OPTIONS = [
  { value: 'male', label: 'Macho' },
  { value: 'female', label: 'Fêmea' },
]

const NEUTERED_OPTIONS = [
  { value: 'yes', label: 'Sim' },
  { value: 'no', label: 'Não' },
]

interface PatientFormProps {
  // O catálogo e os tutores vêm da rota: uma feature não importa a outra
  catalog: Catalog
  guardians: Guardian[]
  patient?: Patient
  // Vem da tela do tutor: o paciente novo já sai ligado a ele
  defaultGuardianId?: string
  submitLabel: string
  isPending: boolean
  error: Error | null
  onSubmit: (input: PatientInput) => void
  onCancel: () => void
}

const toInput = (values: PatientValues): PatientInput => ({
  name: values.name.trim(),
  breedId: values.breedId,
  sex: values.sex,
  neutered: values.neutered === 'yes',
  birthDate: emptyToNull(values.birthDate),
  coatColor: emptyToNull(values.coatColor),
  microchip: emptyToNull(values.microchip),
  guardianId: values.guardianId === NO_GUARDIAN ? null : values.guardianId,
})

const sectionClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

export const PatientForm = ({
  catalog,
  guardians,
  patient,
  defaultGuardianId,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
}: PatientFormProps) => {
  // Um id de tutor na URL que não existe vira "sem tutor"
  const initialGuardianId = patient
    ? patient.guardianId
    : guardians.some((guardian) => guardian.id === defaultGuardianId)
      ? defaultGuardianId
      : null

  // No cadastro, o sexo começa vazio de propósito: a pessoa precisa escolher
  const defaultValues: DefaultValues<PatientValues> = {
    name: patient?.name ?? '',
    speciesId: patient
      ? (catalog.byBreedId.get(patient.breedId)?.species.id ?? '')
      : '',
    breedId: patient?.breedId ?? '',
    sex: patient?.sex,
    neutered: patient?.neutered ? 'yes' : 'no',
    birthDate: patient?.birthDate?.slice(0, 10) ?? '',
    coatColor: patient?.coatColor ?? '',
    microchip: patient?.microchip ?? '',
    guardianId: initialGuardianId ?? NO_GUARDIAN,
  }

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PatientValues>({
    resolver: zodResolver(patientSchema),
    defaultValues,
  })

  const speciesId = watch('speciesId')
  const breeds =
    catalog.species.find((species) => species.id === speciesId)?.breeds ?? []

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(toInput(values)))}
      className="flex flex-col gap-5"
      noValidate
    >
      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Dados do paciente</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <FormField
              label="Nome"
              htmlFor="name"
              required
              error={errors.name?.message}
            >
              <Input
                id="name"
                autoComplete="off"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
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
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // A raça da espécie anterior não serve mais
                    setValue('breedId', '')
                  }}
                >
                  <SelectTrigger
                    id="speciesId"
                    className="w-full"
                    aria-invalid={!!errors.speciesId}
                  >
                    <SelectValue placeholder="Escolha a espécie" />
                  </SelectTrigger>
                  <SelectContent>
                    {catalog.species.map((species) => (
                      <SelectItem key={species.id} value={species.id}>
                        {species.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!speciesId}
                >
                  <SelectTrigger
                    id="breedId"
                    className="w-full"
                    aria-invalid={!!errors.breedId}
                  >
                    <SelectValue
                      placeholder={
                        speciesId ? 'Escolha a raça' : 'Escolha a espécie antes'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {breeds.map((breed) => (
                      <SelectItem key={breed.id} value={breed.id}>
                        {breed.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              options={SEX_OPTIONS}
              invalid={!!errors.sex}
              field={register('sex')}
            />
          </FormField>

          <FormField label="Castrado" htmlFor="neutered">
            <ChoiceGroup
              id="neutered"
              label="Castrado"
              options={NEUTERED_OPTIONS}
              field={register('neutered')}
            />
          </FormField>

          <FormField
            label="Data de nascimento"
            htmlFor="birthDate"
            error={errors.birthDate?.message}
            hint="Opcional. Se não souber o dia, use uma data aproximada."
          >
            <Controller
              control={control}
              name="birthDate"
              render={({ field }) => (
                <DatePicker
                  id="birthDate"
                  value={field.value}
                  onChange={field.onChange}
                  fromYear={1990}
                  invalid={!!errors.birthDate}
                  clearable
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

          <FormField
            label="Microchip"
            htmlFor="microchip"
            error={errors.microchip?.message}
            hint="Opcional. 15 números."
          >
            <Input
              id="microchip"
              inputMode="numeric"
              aria-invalid={!!errors.microchip}
              {...withMask(register('microchip'), maskMicrochip)}
            />
          </FormField>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Tutor</h2>
        <FormField
          label="Tutor responsável"
          htmlFor="guardianId"
          hint="Animal de ONG ou resgate pode ficar sem tutor."
        >
          <Controller
            control={control}
            name="guardianId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="guardianId" className="w-full md:w-1/2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_GUARDIAN}>Sem tutor</SelectItem>
                  {guardians.map((guardian) => (
                    <SelectItem key={guardian.id} value={guardian.id}>
                      {guardian.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        {guardians.length === 0 && (
          <p className="text-muted-foreground mt-3 text-sm">
            Você ainda não tem tutores.{' '}
            <Link
              to="/guardians/new"
              className="text-brand-600 font-semibold hover:underline"
            >
              Cadastrar tutor
            </Link>
          </p>
        )}
      </section>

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
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
