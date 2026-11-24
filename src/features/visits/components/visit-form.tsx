import { zodResolver } from '@hookform/resolvers/zod'
import { Eraser, History, Loader2, Stethoscope, Syringe } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  Controller,
  useForm,
  type UseFormRegisterReturn,
} from 'react-hook-form'
import { z } from 'zod'
import { ChoiceGroup } from '@/components/choice-group'
import { DateTimePicker } from '@/components/date-time-picker'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  bodyConditionLabel,
  formatScore,
  SCALE_SCORES,
  scaleHint,
  scaleMax,
  type BodyConditionScale,
} from '@/lib/body-condition'
import {
  emptyToNull,
  formatDate,
  formatNumber,
  parseDecimal,
  toDateTimeInput,
} from '@/lib/format'
import { maskDecimal, maskInteger, withMask } from '@/lib/masks'
import type { LatestVitalSigns, Visit } from '@/types/models'
import type { VisitInput } from '../api'
import { SOAP_FIELDS } from '../soap'
import { VITAL_SIGNS } from '../vital-signs'

// Vazio passa. Preenchido precisa estar dentro da faixa do backend.
const vitalSign = (min: number, max: number, unit: string) =>
  z.string().refine(
    (value) => {
      const number = parseDecimal(value)
      return number === null || (number >= min && number <= max)
    },
    `Use um valor entre ${formatNumber(min)} e ${formatNumber(max)} ${unit}.`,
  )

const [weight, temperature, heartRate, respiratoryRate] = VITAL_SIGNS.map(
  ({ min, max, unit }) => vitalSign(min, max, unit),
)

const visitSchema = z
  .object({
    type: z.enum(['consultation', 'vaccination']),
    visitedAt: z
      .string()
      .min(1, 'Informe a data e a hora.')
      .refine(
        (value) => value <= toDateTimeInput(new Date()),
        'A data não pode estar no futuro.',
      ),
    weightKg: weight,
    temperatureC: temperature,
    heartRate,
    respiratoryRate,
    // "" = não avaliado. Os rádios só aceitam texto, por isso não é número.
    bodyConditionScore: z.string(),
    subjective: z.string(),
    objective: z.string(),
    assessment: z.string(),
    plan: z.string(),
  })
  // A API aceita uma consulta vazia, mas ela não serve para nada.
  // A vacinação pode ir vazia: as vacinas entram logo depois, na ficha dela.
  .superRefine((values, ctx) => {
    const filled = Object.entries(values).some(
      ([name, value]) =>
        name !== 'type' && name !== 'visitedAt' && value.trim(),
    )
    if (values.type === 'consultation' && !filled)
      ctx.addIssue({
        code: 'custom',
        path: ['root'],
        message: 'Preencha pelo menos um sinal vital ou um campo do SOAP.',
      })
  })

type VisitValues = z.infer<typeof visitSchema>

// O atendimento não pode ser antes do nascimento do paciente.
const visitSchemaFor = (birthDate: string) =>
  visitSchema.superRefine((values, ctx) => {
    if (values.visitedAt.slice(0, 10) < birthDate)
      ctx.addIssue({
        code: 'custom',
        path: ['visitedAt'],
        message: `O paciente nasceu em ${formatDate(birthDate)}. O atendimento não pode ser antes.`,
      })
  })

interface VisitFormProps {
  visit?: Visit
  // Só no atendimento novo: os sinais do último atendimento, como dica
  latest?: LatestVitalSigns
  // "AAAA-MM-DD", do paciente. Serve de limite para a data do atendimento
  birthDate: string
  // A escala do escore corporal da espécie do paciente
  scale: BodyConditionScale
  submitLabel: string
  isPending: boolean
  error: Error | null
  onSubmit: (input: VisitInput) => void
  onCancel: () => void
}

const numberText = (value: number | null | undefined) =>
  value == null ? '' : formatNumber(value)

const toFormValues = (now: string, visit?: Visit): VisitValues => ({
  type: visit?.type ?? 'consultation',
  visitedAt: visit ? toDateTimeInput(new Date(visit.visitedAt)) : now,
  weightKg: numberText(visit?.vitalSigns.weightKg),
  temperatureC: numberText(visit?.vitalSigns.temperatureC),
  heartRate: numberText(visit?.vitalSigns.heartRate),
  respiratoryRate: numberText(visit?.vitalSigns.respiratoryRate),
  bodyConditionScore: visit?.vitalSigns.bodyConditionScore?.toString() ?? '',
  subjective: visit?.soap.subjective ?? '',
  objective: visit?.soap.objective ?? '',
  assessment: visit?.soap.assessment ?? '',
  plan: visit?.soap.plan ?? '',
})

// O campo de hora não tem segundos. Se a pessoa não mexeu na data:
// - no atendimento novo, vale o momento de salvar, com segundos. Sem isso,
//   2 atendimentos no mesmo minuto empatam, e o "último" fica errado.
// - na edição, vale a data original.
const toVisitedAt = (value: string, now: string, visit?: Visit) => {
  if (!visit && value === now) return new Date().toISOString()
  if (visit && value === toDateTimeInput(new Date(visit.visitedAt)))
    return visit.visitedAt
  return new Date(value).toISOString()
}

// Na edição, o escore sem mudança não vai. Assim o back mantém a escala
// dele, mesmo que a espécie do paciente tenha mudado depois.
const toScore = (value: string, visit?: Visit) => {
  const score = parseDecimal(value)
  if (visit && score === visit.vitalSigns.bodyConditionScore) return undefined
  return score
}

// O tipo só vai na criação. A vacinação não manda SOAP: um texto digitado
// antes de trocar para vacinação fica para trás.
const toInput = (
  values: VisitValues,
  now: string,
  visit?: Visit,
): VisitInput => ({
  type: visit ? undefined : values.type,
  visitedAt: toVisitedAt(values.visitedAt, now, visit),
  vitalSigns: {
    weightKg: parseDecimal(values.weightKg),
    temperatureC: parseDecimal(values.temperatureC),
    heartRate: parseDecimal(values.heartRate),
    respiratoryRate: parseDecimal(values.respiratoryRate),
    bodyConditionScore: toScore(values.bodyConditionScore, visit),
  },
  soap:
    values.type === 'vaccination'
      ? undefined
      : {
          subjective: emptyToNull(values.subjective),
          objective: emptyToNull(values.objective),
          assessment: emptyToNull(values.assessment),
          plan: emptyToNull(values.plan),
        },
})

const TYPE_OPTIONS = [
  { value: 'consultation', label: 'Consulta', icon: Stethoscope },
  { value: 'vaccination', label: 'Vacinação', icon: Syringe },
] as const

// Os 2 botões colados, num trilho só. São rádios: o teclado usa as setas.
const TypeSwitch = ({ field }: { field: UseFormRegisterReturn }) => (
  <div
    role="radiogroup"
    aria-label="Tipo do atendimento"
    className="bg-card shadow-card grid grid-cols-2 gap-1 rounded-xl p-1 sm:w-96"
  >
    {TYPE_OPTIONS.map(({ value, label, icon: Icon }) => (
      <label
        key={value}
        className="text-muted-foreground hover:text-foreground has-checked:bg-brand-100 has-checked:text-brand-600 has-focus-visible:ring-ring/50 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors has-focus-visible:ring-3"
      >
        <input type="radio" value={value} className="sr-only" {...field} />
        <Icon className="size-4" />
        {label}
      </label>
    ))}
  </div>
)

// O formulário entra deslizando do lado do botão escolhido
const slideIn = (element: HTMLElement | null, from: 'left' | 'right') => {
  if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  element.animate(
    [
      {
        opacity: 0,
        transform: `translateX(${from === 'right' ? 40 : -40}px)`,
      },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
  )
}

const sectionClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

export const VisitForm = ({
  visit,
  latest,
  birthDate,
  scale: speciesScale,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
}: VisitFormProps) => {
  // A hora de abrir a tela: valor inicial e limite do campo de data
  const [now] = useState(() => toDateTimeInput(new Date()))
  // O nascimento não muda com a tela aberta, então o schema é criado uma vez
  const [schema] = useState(() => visitSchemaFor(birthDate))
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VisitValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(now, visit),
  })

  const score = watch('bodyConditionScore')
  const type = watch('type')

  // Só anima quando o tipo muda, não ao abrir a tela
  const slideRef = useRef<HTMLDivElement>(null)
  const lastType = useRef(type)
  useEffect(() => {
    if (lastType.current === type) return
    lastType.current = type
    slideIn(slideRef.current, type === 'vaccination' ? 'right' : 'left')
  }, [type])
  // Escore já salvo fica na escala dele. Escore novo usa a escala da espécie.
  const scale = visit?.vitalSigns.bodyConditionScale ?? speciesScale
  const max = scaleMax(scale)

  // Copia os últimos sinais para os campos. Quem decide é a pessoa:
  // o peso muda, e um valor antigo não pode entrar como medida nova sem querer.
  const repeatLatest = () => {
    if (!latest) return
    for (const { name } of VITAL_SIGNS)
      setValue(name, numberText(latest[name]), { shouldValidate: true })
  }

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(toInput(values, now, visit)))}
      className="flex flex-col gap-5"
      noValidate
    >
      {/* O tipo fica fora dos cards: ele escolhe qual formulário aparece */}
      {!visit && (
        <div className="flex flex-col gap-2">
          <TypeSwitch field={register('type')} />
          <p className="text-muted-foreground text-[13px]">
            {type === 'vaccination'
              ? 'Sem SOAP. Depois de salvar, registre as vacinas.'
              : 'Sinais vitais e SOAP.'}{' '}
            O tipo não muda depois de salvo.
          </p>
        </div>
      )}

      <div ref={slideRef} className="flex flex-col gap-5">
        <section className={sectionClass}>
          <div className="md:w-1/2">
            <FormField
              label="Data e hora do atendimento"
              htmlFor="visitedAt"
              required
              error={errors.visitedAt?.message}
            >
              <Controller
                control={control}
                name="visitedAt"
                render={({ field }) => (
                  <DateTimePicker
                    id="visitedAt"
                    value={field.value}
                    onChange={field.onChange}
                    max={now}
                    invalid={!!errors.visitedAt}
                  />
                )}
              />
            </FormField>
          </div>
        </section>

        <section className={sectionClass}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">Sinais vitais</h2>
            {latest && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={repeatLatest}
              >
                <History />
                Repetir os de {formatDate(latest.visitedAt)}
              </Button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VITAL_SIGNS.map(({ name, label, unit, integer, decimals }) => {
              const last = latest?.[name]
              return (
                <FormField
                  key={name}
                  label={label}
                  htmlFor={name}
                  error={errors[name]?.message}
                  hint={
                    last != null
                      ? `Último: ${formatNumber(last)} ${unit}`
                      : undefined
                  }
                >
                  <div className="relative">
                    <Input
                      id={name}
                      inputMode={integer ? 'numeric' : 'decimal'}
                      autoComplete="off"
                      className="pr-12"
                      aria-invalid={!!errors[name]}
                      {...withMask(
                        register(name),
                        integer
                          ? maskInteger
                          : (value) => maskDecimal(value, decimals),
                      )}
                    />
                    <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px]">
                      {unit}
                    </span>
                  </div>
                </FormField>
              )
            })}
          </div>

          <div className="mt-5 flex flex-col gap-1.5">
            <div className="flex min-h-7 items-center justify-between gap-3">
              <span className="text-[13px] font-semibold">
                Escore corporal
                <span className="text-muted-foreground font-normal">
                  {' '}
                  (1 a {max})
                </span>
              </span>
              {score && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setValue('bodyConditionScore', '')}
                >
                  <Eraser />
                  Limpar
                </Button>
              )}
            </div>
            <ChoiceGroup
              id="bodyConditionScore"
              label={`Escore corporal, de 1 a ${max}`}
              options={SCALE_SCORES[scale].map((value) => ({
                value: String(value),
                label: formatScore(value),
              }))}
              field={register('bodyConditionScore')}
            />
            <p className="text-muted-foreground text-xs">
              {score
                ? `${formatScore(Number(score))} de ${max}: ${bodyConditionLabel(Number(score), scale).toLowerCase()}`
                : `Não avaliado. ${scaleHint(scale)}`}
            </p>
          </div>
        </section>

        {type === 'consultation' && (
          <section className={sectionClass}>
            <h2 className="mb-4 text-base font-bold">SOAP</h2>
            <div className="flex flex-col gap-4">
              {SOAP_FIELDS.map(({ name, letter, label, placeholder }) => (
                <div key={name} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-brand-100 text-brand-600 mt-6 flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold"
                  >
                    {letter}
                  </span>
                  <div className="min-w-0 flex-1">
                    <FormField label={label} htmlFor={name}>
                      <Textarea
                        id={name}
                        placeholder={placeholder}
                        className="min-h-20"
                        {...register(name)}
                      />
                    </FormField>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {(errors.root || error) && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {errors.root?.message ?? error?.message}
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
