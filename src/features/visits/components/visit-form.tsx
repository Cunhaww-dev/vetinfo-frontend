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
import type { Visit } from '@/types/models'
import type { VisitInput } from '../api'
import { SOAP_FIELDS } from '../soap'
import {
  type MeasuredSign,
  type RecentVitalSigns,
  VITAL_SIGNS,
} from '../vital-signs'
import { SoapSheet } from './soap-sheet'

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

const visitSchema = z.object({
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
  // Só na consulta nova: a primeira parte do SOAP já entra aqui
  subjective: z.string(),
  // Os sinais que o vet não conseguiu medir (ex.: temperatura de peixe).
  // Saem como null, igual a um sinal vazio, mas liberam o obrigatório.
  notMeasured: z.array(z.string()),
})

type VisitValues = z.infer<typeof visitSchema>

// Os sinais que o atendimento precisa ter, na criação e na edição.
// Consulta: os 4 medidos (o escore é opcional). Vacinação: o peso.
// Se não deu para medir, o vet marca "Não aferido".
const REQUIRED_SIGNS: Record<Visit['type'], MeasuredSign[]> = {
  consultation: ['weightKg', 'temperatureC', 'heartRate', 'respiratoryRate'],
  vaccination: ['weightKg'],
}

// O atendimento não pode ser antes do nascimento do paciente.
const visitSchemaFor = (birthDate: string) =>
  visitSchema.superRefine((values, ctx) => {
    if (values.visitedAt.slice(0, 10) < birthDate)
      ctx.addIssue({
        code: 'custom',
        path: ['visitedAt'],
        message: `O paciente nasceu em ${formatDate(birthDate)}. O atendimento não pode ser antes.`,
      })
    for (const name of REQUIRED_SIGNS[values.type])
      if (!values[name].trim() && !values.notMeasured.includes(name))
        ctx.addIssue({
          code: 'custom',
          path: [name],
          message: 'Obrigatório. Se não deu para medir, marque "Não aferido".',
        })
  })

interface VisitFormProps {
  visit?: Visit
  // Só no atendimento novo: o último valor de cada sinal, como dica
  latest?: RecentVitalSigns
  // "AAAA-MM-DD", do paciente. Serve de limite para a data do atendimento
  birthDate: string
  // A escala do escore corporal da espécie do paciente
  scale: BodyConditionScale
  // Na criação, o texto muda com o tipo
  submitLabel: string | ((type: Visit['type']) => string)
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
  subjective: '',
  // Na edição, o sinal obrigatório sem valor já vem como "Não aferido"
  notMeasured: visit
    ? REQUIRED_SIGNS[visit.type].filter(
        (name) => visit.vitalSigns[name] == null,
      )
    : [],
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

// "Não aferido" vence o número: o campo pode ter um valor de antes
const measured = (values: VisitValues, name: MeasuredSign) =>
  values.notMeasured.includes(name) ? null : parseDecimal(values[name])

// O tipo só vai na criação. Do SOAP, só o S da consulta nova passa por aqui:
// o resto tem as etapas dele.
const toInput = (
  values: VisitValues,
  now: string,
  visit?: Visit,
): VisitInput => ({
  type: visit ? undefined : values.type,
  visitedAt: toVisitedAt(values.visitedAt, now, visit),
  vitalSigns: {
    weightKg: measured(values, 'weightKg'),
    temperatureC: measured(values, 'temperatureC'),
    heartRate: measured(values, 'heartRate'),
    respiratoryRate: measured(values, 'respiratoryRate'),
    bodyConditionScore: toScore(values.bodyConditionScore, visit),
  },
  soap:
    !visit && values.type === 'consultation'
      ? { subjective: emptyToNull(values.subjective) }
      : undefined,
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
    className="bg-card shadow-card grid w-full grid-cols-2 gap-0.5 rounded-lg p-0.5 sm:w-64"
  >
    {TYPE_OPTIONS.map(({ value, label, icon: Icon }) => (
      <label
        key={value}
        className="text-muted-foreground hover:text-foreground has-checked:bg-brand-100 has-checked:text-brand-600 has-focus-visible:ring-ring/50 flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[13px] font-semibold transition-colors has-focus-visible:ring-3"
      >
        <input type="radio" value={value} className="sr-only" {...field} />
        <Icon className="size-3.5" />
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

  const required = REQUIRED_SIGNS[type]
  const notMeasured = watch('notMeasured')

  // Copia os últimos sinais para os campos. Quem decide é a pessoa:
  // o peso muda, e um valor antigo não pode entrar como medida nova sem querer.
  // O escore só vem se estiver na mesma escala da espécie.
  const repeatLatest = () => {
    if (!latest) return
    for (const { name } of VITAL_SIGNS)
      if (latest[name] != null && !notMeasured.includes(name))
        setValue(name, numberText(latest[name]), { shouldValidate: true })
    if (
      latest.bodyConditionScore != null &&
      latest.bodyConditionScale === scale
    )
      setValue('bodyConditionScore', String(latest.bodyConditionScore))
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
              ? 'Sinais vitais agora. Depois: vacinas, fotos e anexos.'
              : 'Sinais vitais e o S agora. O resto do SOAP vem em etapas.'}{' '}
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
                Repetir os últimos
              </Button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VITAL_SIGNS.map(({ name, label, unit, integer, decimals }) => {
              const last = latest?.[name]
              const skipped = notMeasured.includes(name)
              return (
                <FormField
                  key={name}
                  label={label}
                  htmlFor={name}
                  required={required.includes(name)}
                  // Marcado como não aferido, o aviso de obrigatório some na hora.
                  // O envio confere tudo de novo.
                  error={skipped ? undefined : errors[name]?.message}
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
                      className={skipped ? 'bg-muted pr-3' : 'pr-12'}
                      aria-invalid={!skipped && !!errors[name]}
                      // Não aferido: o campo fica vazio e travado
                      readOnly={skipped}
                      placeholder={skipped ? 'Não aferido' : undefined}
                      tabIndex={skipped ? -1 : undefined}
                      {...withMask(
                        register(name),
                        integer
                          ? maskInteger
                          : (value) => maskDecimal(value, decimals),
                      )}
                    />
                    {!skipped && (
                      <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px]">
                        {unit}
                      </span>
                    )}
                  </div>
                  <label className="text-muted-foreground flex w-fit cursor-pointer items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      value={name}
                      className="accent-brand-500 size-3.5"
                      {...register('notMeasured')}
                      // Marcar limpa o valor de antes
                      onClick={(event) => {
                        if (event.currentTarget.checked) setValue(name, '')
                      }}
                    />
                    Não aferido
                  </label>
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

        {/* A consulta nova já começa o SOAP: o que o tutor conta vem primeiro */}
        {!visit && type === 'consultation' && (
          <SoapSheet
            id="subjective"
            field={SOAP_FIELDS[0]}
            stepLabel="Etapa 1 de 4. As outras vêm depois"
            minHeight={192}
            {...register('subjective')}
          />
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
          {typeof submitLabel === 'function' ? submitLabel(type) : submitLabel}
        </Button>
      </div>
    </form>
  )
}
