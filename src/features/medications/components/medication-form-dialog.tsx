import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Pill } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ChoiceGroup } from '@/components/choice-group'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { daysFromTodayIso, emptyToNull, todayIso } from '@/lib/format'
import type { Medication } from '@/types/models'
import type { MedicationInput } from '../api'
import { useCreateMedication, useUpdateMedication } from '../hooks'
import { ROUTE_LABELS, ROUTES } from '@/lib/medication-routes'

const medicationSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe o nome do medicamento.'),
    dosage: z.string().trim().min(1, 'Informe a dose.'),
    frequency: z.string().trim().min(1, 'Informe a frequência.'),
    route: z.enum(ROUTES, { error: 'Escolha a via.' }),
    startDate: z.string().min(1, 'Informe o início.'),
    endDate: z.string(),
    continuousUse: z.enum(['yes', 'no']),
    notes: z.string(),
  })
  // A mesma regra do back (INVALID_MEDICATION_DATES)
  .refine(({ startDate, endDate }) => !endDate || endDate >= startDate, {
    path: ['endDate'],
    message: 'O término não pode ser antes do início.',
  })

type MedicationValues = z.infer<typeof medicationSchema>

const toFormValues = (medication?: Medication): MedicationValues => ({
  name: medication?.name ?? '',
  dosage: medication?.dosage ?? '',
  frequency: medication?.frequency ?? '',
  route: medication?.route ?? 'oral',
  startDate: medication?.startDate ?? todayIso(),
  endDate: medication?.endDate ?? '',
  continuousUse: medication?.continuousUse ? 'yes' : 'no',
  notes: medication?.notes ?? '',
})

const toInput = (values: MedicationValues): MedicationInput => ({
  name: values.name.trim(),
  dosage: values.dosage.trim(),
  frequency: values.frequency.trim(),
  route: values.route,
  startDate: values.startDate,
  endDate: values.endDate || null,
  continuousUse: values.continuousUse === 'yes',
  notes: emptyToNull(values.notes),
})

// A prescrição pode começar depois e durar meses. O limite só pega erro de digitação.
const MAX_DATE = daysFromTodayIso(365 * 2)

interface MedicationFormDialogProps {
  visitId: string
  // Com a medicação, o form edita. Sem ela, prescreve uma nova.
  medication?: Medication
  open: boolean
  onOpenChange: (open: boolean) => void
}

// O conteúdo fica num componente separado: ele monta de novo a cada abertura,
// e o form começa limpo (ou com os dados da medicação escolhida).
export const MedicationFormDialog = ({
  open,
  onOpenChange,
  ...props
}: MedicationFormDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      {open && <MedicationForm {...props} onDone={() => onOpenChange(false)} />}
    </DialogContent>
  </Dialog>
)

interface MedicationFormProps {
  visitId: string
  medication?: Medication
  onDone: () => void
}

const MedicationForm = ({
  visitId,
  medication,
  onDone,
}: MedicationFormProps) => {
  const create = useCreateMedication(visitId)
  const update = useUpdateMedication(medication?.id ?? '')
  const mutation = medication ? update : create
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MedicationValues>({
    resolver: zodResolver(medicationSchema),
    defaultValues: toFormValues(medication),
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit((values) =>
        mutation.mutate(toInput(values), {
          onSuccess: () => {
            toast.success(
              medication ? 'Medicação atualizada' : 'Medicação prescrita',
            )
            onDone()
          },
        }),
      )}
    >
      <DialogHeader>
        <div className="bg-info-light text-info mb-1 flex size-11 items-center justify-center rounded-xl">
          <Pill className="size-5" />
        </div>
        <DialogTitle className="text-lg font-bold">
          {medication ? 'Editar medicação' : 'Prescrever medicação'}
        </DialogTitle>
        <DialogDescription>
          A medicação fica no atendimento e no histórico do paciente.
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Medicamento"
        htmlFor="medication-name"
        required
        error={errors.name?.message}
      >
        <Input
          id="medication-name"
          placeholder="Amoxicilina 250 mg"
          autoComplete="off"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Dose"
          htmlFor="medication-dosage"
          required
          error={errors.dosage?.message}
        >
          <Input
            id="medication-dosage"
            placeholder="10 mg/kg"
            autoComplete="off"
            aria-invalid={!!errors.dosage}
            {...register('dosage')}
          />
        </FormField>
        <FormField
          label="Frequência"
          htmlFor="medication-frequency"
          required
          error={errors.frequency?.message}
        >
          <Input
            id="medication-frequency"
            placeholder="A cada 12 horas"
            autoComplete="off"
            aria-invalid={!!errors.frequency}
            {...register('frequency')}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Via"
          htmlFor="medication-route"
          required
          error={errors.route?.message}
        >
          <Controller
            control={control}
            name="route"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="medication-route"
                  className="h-11 w-full"
                  aria-invalid={!!errors.route}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROUTES.map((route) => (
                    <SelectItem key={route} value={route}>
                      {ROUTE_LABELS[route]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        <FormField label="Uso contínuo" htmlFor="medication-continuous">
          <ChoiceGroup
            id="medication-continuous"
            label="Uso contínuo"
            options={[
              { value: 'no', label: 'Não' },
              { value: 'yes', label: 'Sim' },
            ]}
            field={register('continuousUse')}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Início"
          htmlFor="medication-start"
          required
          error={errors.startDate?.message}
        >
          <Controller
            control={control}
            name="startDate"
            render={({ field }) => (
              <DatePicker
                id="medication-start"
                value={field.value}
                onChange={field.onChange}
                max={MAX_DATE}
                fromYear={2000}
                invalid={!!errors.startDate}
              />
            )}
          />
        </FormField>
        <FormField
          label="Término"
          htmlFor="medication-end"
          error={errors.endDate?.message}
          hint="Vazio: sem data para acabar."
        >
          <Controller
            control={control}
            name="endDate"
            render={({ field }) => (
              <DatePicker
                id="medication-end"
                value={field.value}
                onChange={field.onChange}
                max={MAX_DATE}
                fromYear={2000}
                invalid={!!errors.endDate}
                clearable
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Observações" htmlFor="medication-notes">
        <Textarea
          id="medication-notes"
          placeholder="Dar junto com a comida"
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

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="animate-spin" />}
          {medication ? 'Salvar alterações' : 'Prescrever'}
        </Button>
      </DialogFooter>
    </form>
  )
}
