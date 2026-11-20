import { zodResolver } from '@hookform/resolvers/zod'
import { GraduationCap, Loader2, UserRound } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { SpeciesIcon } from '@/components/species-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { emptyToNull } from '@/lib/format'
import { maskInteger, withMask } from '@/lib/masks'
import { cn } from '@/lib/utils'
import type { Guardian, Patient, ShareType } from '@/types/models'
import type { ShareInput } from '../api'

// Prazos prontos. O back aceita até 90 dias.
const VALIDITY_OPTIONS = [
  { value: '1', label: '1 dia' },
  { value: '7', label: '7 dias' },
  { value: '30', label: '30 dias' },
  { value: '90', label: '90 dias' },
]

const DAY_MS = 24 * 60 * 60 * 1000

const shareSchema = z
  .object({
    type: z.enum(['guardian', 'third_party']),
    guardianId: z.string(),
    patientIds: z.array(z.string()).min(1, 'Escolha pelo menos um paciente.'),
    recipientName: z.string(),
    days: z.string(),
    maxUses: z
      .string()
      .refine(
        (value) => !value || (Number(value) >= 1 && Number(value) <= 999),
        'Use um número de 1 a 999.',
      ),
  })
  .refine(({ type, guardianId }) => type !== 'guardian' || guardianId, {
    path: ['guardianId'],
    message: 'Escolha o tutor.',
  })

type ShareValues = z.infer<typeof shareSchema>

const toInput = (values: ShareValues): ShareInput => {
  const days = Number(values.days)
  return {
    type: values.type,
    guardianId: values.type === 'guardian' ? values.guardianId : null,
    patientIds: values.patientIds,
    recipientName: emptyToNull(values.recipientName),
    // 1 minuto a menos: o relógio do computador pode estar à frente do servidor
    expiresAt: new Date(Date.now() + days * DAY_MS - 60_000).toISOString(),
    maxUses: values.maxUses ? Number(values.maxUses) : null,
  }
}

const TYPE_OPTIONS: {
  value: ShareType
  title: string
  description: string
  icon: typeof UserRound
}[] = [
  {
    value: 'guardian',
    title: 'Para o tutor',
    description: 'O tutor vê o prontuário dos próprios animais.',
    icon: UserRound,
  },
  {
    value: 'third_party',
    title: 'Para estudo',
    description:
      'Estudante ou outro profissional. Pede o consentimento do tutor. Sem dados do tutor e sem microchip.',
    icon: GraduationCap,
  },
]

interface ShareFormProps {
  patients: Patient[]
  guardians: Guardian[]
  // Quem abre pela ficha do paciente já chega com ele marcado
  patientId?: string
  isPending: boolean
  error: Error | null
  onSubmit: (input: ShareInput) => void
  onCancel: () => void
}

export const ShareForm = ({
  patients,
  guardians,
  patientId,
  isPending,
  error,
  onSubmit,
  onCancel,
}: ShareFormProps) => {
  const start = patients.find(({ id }) => id === patientId)
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ShareValues>({
    resolver: zodResolver(shareSchema),
    defaultValues: {
      // O form começa no código do tutor, o caso mais comum
      type: 'guardian',
      guardianId: start?.guardianId ?? '',
      patientIds: start ? [start.id] : [],
      recipientName: '',
      days: '7',
      maxUses: '',
    },
  })

  const type = watch('type')
  const guardianId = watch('guardianId')
  const patientIds = watch('patientIds')

  // Tutor: só os animais dele. Estudo: os que têm tutor (o consentimento é dele).
  const options =
    type === 'guardian'
      ? patients.filter((patient) => patient.guardianId === guardianId)
      : patients.filter((patient) => patient.guardianId)

  const changeType = (next: ShareType) => {
    setValue('type', next)
    // A lista muda. Fica marcado só o que ainda aparece.
    setValue(
      'patientIds',
      patientIds.filter((id) =>
        patients.some(
          (patient) =>
            patient.id === id &&
            (next === 'guardian'
              ? patient.guardianId === guardianId
              : patient.guardianId),
        ),
      ),
    )
  }

  const changeGuardian = (next: string) => {
    setValue('guardianId', next, { shouldValidate: true })
    // O código do tutor costuma levar todos os animais dele
    setValue(
      'patientIds',
      patients
        .filter((patient) => patient.guardianId === next)
        .map(({ id }) => id),
      { shouldValidate: true },
    )
  }

  const togglePatient = (id: string) =>
    setValue(
      'patientIds',
      patientIds.includes(id)
        ? patientIds.filter((item) => item !== id)
        : [...patientIds, id],
      { shouldValidate: true },
    )

  const sectionClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit((values) => onSubmit(toInput(values)))}
    >
      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Para quem é o código?</h2>
        <div
          role="radiogroup"
          aria-label="Tipo do código"
          className="grid gap-3 sm:grid-cols-2"
        >
          {TYPE_OPTIONS.map(({ value, title, description, icon: Icon }) => (
            <label
              key={value}
              className="border-input has-checked:border-brand-500 has-checked:bg-brand-100/50 has-focus-visible:ring-ring/50 flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name="share-type"
                value={value}
                checked={type === value}
                onChange={() => changeType(value)}
                className="sr-only"
              />
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg',
                  type === value
                    ? 'bg-brand-500 text-white'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-muted-foreground text-[13px]">
                  {description}
                </p>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Pacientes</h2>

        {type === 'guardian' && (
          <div className="mb-4 md:w-1/2">
            <FormField
              label="Tutor"
              htmlFor="share-guardian"
              required
              error={errors.guardianId?.message}
            >
              <Controller
                control={control}
                name="guardianId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={changeGuardian}>
                    <SelectTrigger
                      id="share-guardian"
                      className="h-11 w-full"
                      aria-invalid={!!errors.guardianId}
                    >
                      <SelectValue placeholder="Escolha o tutor" />
                    </SelectTrigger>
                    <SelectContent>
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
          </div>
        )}

        {type === 'guardian' && !guardianId ? (
          <p className="text-muted-foreground text-sm">
            Escolha o tutor para ver os animais dele.
          </p>
        ) : options.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {type === 'guardian'
              ? 'Este tutor ainda não tem pacientes.'
              : 'Nenhum paciente com tutor. O estudo pede o consentimento do tutor.'}
          </p>
        ) : (
          <ul
            className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Pacientes do código"
          >
            {options.map((patient) => (
              <li key={patient.id}>
                <label className="border-input has-checked:border-brand-500 has-checked:bg-brand-100/50 has-focus-visible:ring-ring/50 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors has-focus-visible:ring-3">
                  <input
                    type="checkbox"
                    checked={patientIds.includes(patient.id)}
                    onChange={() => togglePatient(patient.id)}
                    className="accent-brand-500 size-4"
                  />
                  <SpeciesIcon
                    species={patient.species.name}
                    className="text-brand-600 size-4"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {patient.name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {errors.patientIds && (
          <p className="text-error mt-2 text-xs" role="alert">
            {errors.patientIds.message}
          </p>
        )}
        {type === 'third_party' && (
          <p className="text-muted-foreground mt-3 text-xs">
            Cada paciente precisa do consentimento do tutor atual (aba
            "Consentimento" da ficha).
          </p>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Acesso</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <FormField
            label={type === 'guardian' ? 'Nome no código' : 'Quem vai ver'}
            htmlFor="share-recipient"
            hint="Só para você reconhecer o código depois."
          >
            <Input
              id="share-recipient"
              placeholder={
                type === 'guardian' ? 'Tutora da Mel' : 'Turma de clínica'
              }
              autoComplete="off"
              {...register('recipientName')}
            />
          </FormField>
          <FormField label="Vale por" htmlFor="share-days">
            <Controller
              control={control}
              name="days"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="share-days" className="h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VALIDITY_OPTIONS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField
            label="Limite de acessos"
            htmlFor="share-max-uses"
            error={errors.maxUses?.message}
            hint="Vazio: sem limite. Cada abertura do link conta 1."
          >
            <Input
              id="share-max-uses"
              inputMode="numeric"
              placeholder="Sem limite"
              autoComplete="off"
              aria-invalid={!!errors.maxUses}
              {...withMask(register('maxUses'), maskInteger)}
            />
          </FormField>
        </div>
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
          Gerar código
        </Button>
      </div>
    </form>
  )
}
