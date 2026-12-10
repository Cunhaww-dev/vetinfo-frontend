import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, type DefaultValues } from 'react-hook-form'
import { z } from 'zod'
import { ChoiceGroup } from '@/components/choice-group'
import { Combobox } from '@/components/combobox'
import { DatePicker } from '@/components/date-picker'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SpeciesIcon } from '@/components/species-icon'
import { emptyToNull, todayIso } from '@/lib/format'
import { MICROCHIP_LENGTHS, maskMicrochip, withMask } from '@/lib/masks'
import type { Catalog, Guardian, Patient } from '@/types/models'
import type { PatientInput } from '../api'
import { PatientPhoto } from './patient-photo'
import { PhotoPicker } from '@/components/photo-picker'

// "none" quer dizer "sem tutor" (o campo não fica vazio).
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
    .min(1, 'Informe a data de nascimento.')
    .refine((value) => value <= todayIso(), 'A data não pode estar no futuro.'),
  coatColor: z.string(),
  microchip: z
    .string()
    .refine(
      (value) => !value || MICROCHIP_LENGTHS.includes(value.length),
      'O microchip tem 15 números. Os chips antigos têm 9 ou 10.',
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
  // photo: só no cadastro. Na edição, a foto muda na hora (PatientPhoto).
  onSubmit: (input: PatientInput, photo: File | null) => void
  onCancel: () => void
}

const toInput = (values: PatientValues): PatientInput => ({
  name: values.name.trim(),
  breedId: values.breedId,
  sex: values.sex,
  neutered: values.neutered === 'yes',
  birthDate: values.birthDate,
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
    speciesId: patient?.species.id ?? '',
    breedId: patient?.breedId ?? '',
    sex: patient?.sex,
    neutered: patient?.neutered ? 'yes' : 'no',
    birthDate: patient?.birthDate.slice(0, 10) ?? '',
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

  const [photo, setPhoto] = useState<File | null>(null)
  const speciesId = watch('speciesId')
  const breeds =
    catalog.species.find((species) => species.id === speciesId)?.breeds ?? []

  return (
    // Como no Minimals: a foto e o tutor na esquerda, os dados do paciente na direita
    <form
      onSubmit={handleSubmit((values) => onSubmit(toInput(values), photo))}
      className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]"
      noValidate
    >
      {/* Na esquerda: a foto e, embaixo, o tutor */}
      <div className="flex min-w-0 flex-col gap-5">
        <section className={`${sectionClass} animate-rise`}>
          {patient ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <PatientPhoto
                patient={patient}
                className="size-32 rounded-full"
                iconClassName="size-12"
              />
              <p className="text-muted-foreground text-xs">
                Clique na foto para trocar. JPEG, PNG ou WEBP, até 5 MB
              </p>
            </div>
          ) : (
            <PhotoPicker file={photo} onChange={setPhoto} />
          )}
        </section>
        {/* flex-1: o tutor cresce até a altura dos dados do paciente */}
        <section
          className={`${sectionClass} animate-rise flex-1`}
          style={{ animationDelay: '60ms' }}
        >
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
                <Combobox
                  id="guardianId"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: NO_GUARDIAN, label: 'Sem tutor' },
                    ...guardians.map((guardian) => ({
                      value: guardian.id,
                      label: guardian.name,
                    })),
                  ]}
                  placeholder="Escolha o tutor"
                  searchPlaceholder="Buscar tutor pelo nome"
                  emptyText="Tutor não encontrado."
                />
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
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <section
          className={`${sectionClass} animate-rise`}
          style={{ animationDelay: '120ms' }}
        >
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
                  <Combobox
                    id="speciesId"
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value)
                      // A raça da espécie anterior não serve mais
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
                    searchPlaceholder="Buscar espécie"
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
                    value={field.value}
                    onChange={field.onChange}
                    disabled={!speciesId}
                    options={breeds.map((breed) => ({
                      value: breed.id,
                      label: breed.name,
                    }))}
                    placeholder={
                      speciesId ? 'Escolha a raça' : 'Escolha a espécie antes'
                    }
                    searchPlaceholder="Buscar raça"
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
                    value={field.value}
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

            <FormField
              label="Microchip"
              htmlFor="microchip"
              error={errors.microchip?.message}
              hint="Opcional. 15 números, ou 9 ou 10 nos chips antigos."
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
      </div>

      {error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px] md:col-span-2"
          role="alert"
        >
          {error.message}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end md:col-span-2">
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
