import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus, Syringe } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { DatePicker } from '@/components/date-picker'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  daysFromTodayIso,
  emptyToNull,
  formatDate,
  todayIso,
} from '@/lib/format'
import type { Vaccine } from '@/types/models'
import type { VaccineInput } from '../api'
import { useCreateVaccine, useUpdateVaccine } from '../hooks'
import { addDaysIso } from '../next-dose'

// Atalhos no campo do nome. O vet pode digitar qualquer outra.
const COMMON_VACCINES = [
  'V8',
  'V10',
  'Antirrábica',
  'Gripe canina',
  'Giárdia',
  'Leishmaniose',
  'V3 felina',
  'V4 felina',
  'V5 felina',
]

// Atalhos para a próxima dose, contados da data da aplicação
const NEXT_DOSE_SHORTCUTS = [
  { label: '+21 dias', days: 21 },
  { label: '+30 dias', days: 30 },
  { label: '+1 ano', days: 365 },
]

// As 3 regras de data do back (INVALID_VACCINE_DATES)
const vaccineSchemaFor = (birthDate: string) =>
  z
    .object({
      name: z.string().trim().min(1, 'Informe a vacina.'),
      appliedAt: z
        .string()
        .min(1, 'Informe a data da aplicação.')
        .refine(
          (value) => value <= todayIso(),
          'A data não pode estar no futuro.',
        )
        .refine(
          (value) => value >= birthDate,
          `O paciente nasceu em ${formatDate(birthDate)}. A aplicação não pode ser antes.`,
        ),
      nextDoseAt: z.string(),
      manufacturer: z.string(),
      batch: z.string(),
      notes: z.string(),
    })
    .refine(
      ({ appliedAt, nextDoseAt }) => !nextDoseAt || nextDoseAt > appliedAt,
      {
        path: ['nextDoseAt'],
        message: 'A próxima dose vem depois da aplicação.',
      },
    )

type VaccineValues = z.infer<ReturnType<typeof vaccineSchemaFor>>

const toFormValues = (
  vaccine?: Vaccine,
  defaultDate?: string,
): VaccineValues => ({
  name: vaccine?.name ?? '',
  appliedAt: vaccine?.appliedAt ?? defaultDate ?? todayIso(),
  nextDoseAt: vaccine?.nextDoseAt ?? '',
  manufacturer: vaccine?.manufacturer ?? '',
  batch: vaccine?.batch ?? '',
  notes: vaccine?.notes ?? '',
})

const toInput = (values: VaccineValues): VaccineInput => ({
  name: values.name.trim(),
  appliedAt: values.appliedAt,
  nextDoseAt: values.nextDoseAt || null,
  manufacturer: emptyToNull(values.manufacturer),
  batch: emptyToNull(values.batch),
  notes: emptyToNull(values.notes),
})

// Reforço anual com folga. O limite só pega erro de digitação.
const MAX_NEXT_DOSE = daysFromTodayIso(365 * 3)

interface VaccineFormDialogProps {
  patientId: string
  // "AAAA-MM-DD". A aplicação não pode ser antes do nascimento.
  birthDate: string
  // Dentro de um atendimento, a vacina fica ligada a ele
  visitId?: string
  // A data inicial da aplicação (no atendimento, a data dele)
  defaultDate?: string
  // Com a vacina, o form edita
  vaccine?: Vaccine
  open: boolean
  onOpenChange: (open: boolean) => void
}

// O form monta de novo a cada abertura, e começa limpo
export const VaccineFormDialog = ({
  open,
  onOpenChange,
  ...props
}: VaccineFormDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      {open && <VaccineForm {...props} onDone={() => onOpenChange(false)} />}
    </DialogContent>
  </Dialog>
)

interface VaccineFormProps extends Omit<
  VaccineFormDialogProps,
  'open' | 'onOpenChange'
> {
  onDone: () => void
  // Na página, sem dialog: sem o cabeçalho, e o cancelar é opcional
  inline?: boolean
  onCancel?: () => void
}

export const VaccineForm = ({
  patientId,
  birthDate,
  visitId,
  defaultDate,
  vaccine,
  onDone,
  inline = false,
  onCancel,
}: VaccineFormProps) => {
  const create = useCreateVaccine(patientId, visitId ?? null)
  const update = useUpdateVaccine(vaccine?.id ?? '')
  const mutation = vaccine ? update : create
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<VaccineValues>({
    resolver: zodResolver(vaccineSchemaFor(birthDate)),
    defaultValues: toFormValues(vaccine, defaultDate),
  })

  const name = watch('name')

  const setNextDose = (days: number) => {
    const appliedAt = getValues('appliedAt')
    if (appliedAt)
      setValue('nextDoseAt', addDaysIso(appliedAt, days), {
        shouldValidate: true,
      })
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit((values) =>
        mutation.mutate(toInput(values), {
          onSuccess: () => {
            toast.success(vaccine ? 'Vacina atualizada' : 'Vacina registrada')
            onDone()
          },
        }),
      )}
    >
      {!inline && (
        <DialogHeader>
          <div className="bg-purple-light text-purple mb-1 flex size-11 items-center justify-center rounded-xl">
            <Syringe className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold">
            {vaccine ? 'Editar vacina' : 'Registrar vacina'}
          </DialogTitle>
          <DialogDescription>
            {visitId
              ? 'A vacina fica neste atendimento e na carteira do paciente.'
              : 'Use para vacinas antigas, de antes do VetInfo ou de outra clínica.'}
          </DialogDescription>
        </DialogHeader>
      )}

      <FormField
        label="Vacina"
        htmlFor="vaccine-name"
        required
        error={errors.name?.message}
      >
        <Input
          id="vaccine-name"
          placeholder="Digite ou escolha abaixo"
          autoComplete="off"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
        <div className="flex flex-wrap gap-1.5">
          {COMMON_VACCINES.map((common) => (
            <Button
              key={common}
              type="button"
              variant={name === common ? 'default' : 'secondary'}
              size="xs"
              aria-pressed={name === common}
              onClick={() => setValue('name', common, { shouldValidate: true })}
            >
              {common}
            </Button>
          ))}
        </div>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Aplicação"
          htmlFor="vaccine-applied"
          required
          error={errors.appliedAt?.message}
        >
          <Controller
            control={control}
            name="appliedAt"
            render={({ field }) => (
              <DatePicker
                id="vaccine-applied"
                value={field.value}
                onChange={field.onChange}
                fromYear={Number(birthDate.slice(0, 4))}
                invalid={!!errors.appliedAt}
              />
            )}
          />
        </FormField>
        <FormField
          label="Próxima dose"
          htmlFor="vaccine-next"
          error={errors.nextDoseAt?.message}
        >
          <Controller
            control={control}
            name="nextDoseAt"
            render={({ field }) => (
              <DatePicker
                id="vaccine-next"
                value={field.value}
                onChange={field.onChange}
                max={MAX_NEXT_DOSE}
                fromYear={Number(birthDate.slice(0, 4))}
                invalid={!!errors.nextDoseAt}
                clearable
              />
            )}
          />
          <div className="flex flex-wrap gap-1.5">
            {NEXT_DOSE_SHORTCUTS.map(({ label, days }) => (
              <Button
                key={label}
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => setNextDose(days)}
              >
                {label}
              </Button>
            ))}
          </div>
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Fabricante" htmlFor="vaccine-manufacturer">
          <Input
            id="vaccine-manufacturer"
            placeholder="Zoetis"
            autoComplete="off"
            {...register('manufacturer')}
          />
        </FormField>
        <FormField label="Lote" htmlFor="vaccine-batch">
          <Input
            id="vaccine-batch"
            placeholder="L12345"
            autoComplete="off"
            {...register('batch')}
          />
        </FormField>
      </div>

      <FormField label="Observações" htmlFor="vaccine-notes">
        <Textarea
          id="vaccine-notes"
          className="min-h-20"
          {...register('notes')}
        />
      </FormField>

      {mutation.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {mutation.error.message}
        </p>
      )}

      {inline ? (
        <div className="flex flex-wrap justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Plus />
            )}
            Adicionar vacina
          </Button>
        </div>
      ) : (
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel ?? onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" />}
            {vaccine ? 'Salvar alterações' : 'Registrar'}
          </Button>
        </DialogFooter>
      )}
    </form>
  )
}
