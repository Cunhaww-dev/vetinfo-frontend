import { CircleStop, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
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
import { formatDate, todayIso } from '@/lib/format'
import type { Medication } from '@/types/models'
import { useStopMedication } from '../hooks'

interface StopMedicationDialogProps {
  // undefined = fechado
  medication?: Medication
  onClose: () => void
}

// Encerra o uso contínuo. A data já vem com hoje: o tutor às vezes
// avisa dias depois que parou, e aí o vet muda.
export const StopMedicationDialog = ({
  medication,
  onClose,
}: StopMedicationDialogProps) => (
  <Dialog open={!!medication} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="sm:max-w-md">
      {/* A key zera a data a cada medicação aberta */}
      {medication && (
        <StopForm
          key={medication.id}
          medication={medication}
          onClose={onClose}
        />
      )}
    </DialogContent>
  </Dialog>
)

const StopForm = ({
  medication,
  onClose,
}: {
  medication: Medication
  onClose: () => void
}) => {
  const [date, setDate] = useState(todayIso())
  const stop = useStopMedication()
  // O texto "2026-12-01" compara certo como string
  const beforeStart = !!date && date < medication.startDate
  const invalid = !date || beforeStart

  const confirm = () =>
    stop.mutate(
      { id: medication.id, stoppedAt: date },
      {
        onSuccess: () => {
          toast.success('Uso encerrado', {
            description: `${medication.name} saiu dos remédios em uso.`,
          })
          onClose()
        },
      },
    )

  return (
    <>
      <DialogHeader>
        <div className="bg-purple-light text-purple mb-1 flex size-11 items-center justify-center rounded-xl">
          <CircleStop className="size-5" />
        </div>
        <DialogTitle className="text-lg font-bold">
          Encerrar o uso de {medication.name}?
        </DialogTitle>
        <DialogDescription>
          A prescrição continua no atendimento como foi feita. Só fica
          registrado o dia em que o paciente parou.
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Parou em"
        htmlFor="medication-stop"
        required
        error={
          beforeStart
            ? `Não pode ser antes do início (${formatDate(medication.startDate)}).`
            : undefined
        }
      >
        <DatePicker
          id="medication-stop"
          value={date}
          onChange={setDate}
          fromYear={Number(medication.startDate.slice(0, 4))}
          invalid={beforeStart}
        />
      </FormField>

      {stop.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {stop.error.message}
        </p>
      )}

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button disabled={invalid || stop.isPending} onClick={confirm}>
          {stop.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            <CircleStop />
          )}
          Encerrar uso
        </Button>
      </DialogFooter>
    </>
  )
}
