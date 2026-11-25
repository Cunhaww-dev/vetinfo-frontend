import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { GraduationCap, Loader2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Combobox } from '@/components/combobox'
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
  // Os pacientes com consentimento ativo: só eles podem ir para estudo
  consentedIds: string[]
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
  consentedIds,
  patientId,
  isPending,
  error,
  onSubmit,
  onCancel,
}: ShareFormProps) => {
  const start = patients.find(({ id }) => id === patientId)
  const [showBlocked, setShowBlocked] = useState(false)
  const consented = new Set(consentedIds)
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
    },
  })

  const type = watch('type')
  const guardianId = watch('guardianId')
  const patientIds = watch('patientIds')

  // Tutor: só os animais dele. Estudo: só os liberados pelo tutor.
  // O switch mostra os outros, travados, para o vet saber quem falta liberar.
  const canShare = (patient: Patient, as: ShareType) =>
    as === 'guardian'
      ? patient.guardianId === guardianId
      : consented.has(patient.id)
  const options =
    type === 'guardian'
      ? patients.filter((patient) => canShare(patient, 'guardian'))
      : patients.filter((patient) => consented.has(patient.id))
  const blocked =
    type === 'third_party'
      ? patients.filter((patient) => !consented.has(patient.id))
      : []

  const changeType = (next: ShareType) => {
    setValue('type', next)
    // A lista muda. Fica marcado só o que ainda aparece.
    setValue(
      'patientIds',
      patientIds.filter((id) =>
        patients.some(
          (patient) => patient.id === id && canShare(patient, next),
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
                  <Combobox
                    id="share-guardian"
                    value={field.value}
                    onChange={changeGuardian}
                    options={guardians.map((guardian) => ({
                      value: guardian.id,
                      label: guardian.name,
                    }))}
                    placeholder="Escolha o tutor"
                    searchPlaceholder="Buscar tutor pelo nome"
                    emptyText="Tutor não encontrado."
                    invalid={!!errors.guardianId}
                  />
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
              : 'Nenhum paciente liberado para estudo. Registre o consentimento do tutor na aba "Consentimento" da ficha.'}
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
        {blocked.length > 0 && (
          <div className="mt-4 border-t border-dashed pt-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <button
                type="button"
                role="switch"
                aria-checked={showBlocked}
                onClick={() => setShowBlocked((value) => !value)}
                className={cn(
                  'focus-visible:ring-ring/50 relative h-6 w-10 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-3',
                  showBlocked ? 'bg-brand-500' : 'bg-input',
                )}
              >
                <span
                  className={cn(
                    'absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform',
                    showBlocked && 'translate-x-4',
                  )}
                />
              </button>
              <span>
                Ver os pacientes sem consentimento{' '}
                <span className="text-muted-foreground">
                  ({blocked.length})
                </span>
              </span>
            </label>
            {showBlocked && (
              <ul
                className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
                aria-label="Pacientes sem consentimento"
              >
                {blocked.map((patient) => (
                  <li
                    key={patient.id}
                    className="bg-muted/50 flex items-center gap-3 rounded-xl border border-dashed px-3 py-2"
                  >
                    <SpeciesIcon
                      species={patient.species.name}
                      className="text-muted-foreground size-4 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="text-muted-foreground block truncate text-sm font-semibold">
                        {patient.name}
                      </span>
                      {/* Sem tutor não tem quem assine: não adianta mandar para a aba */}
                      {patient.guardianId ? (
                        <Link
                          to="/patients/$patientId"
                          params={{ patientId: patient.id }}
                          search={{ tab: 'consent' }}
                          className="text-brand-600 text-xs font-semibold hover:underline"
                        >
                          Registrar consentimento
                        </Link>
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          Sem tutor
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Acesso</h2>
        <div className="grid gap-4 md:grid-cols-2">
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
