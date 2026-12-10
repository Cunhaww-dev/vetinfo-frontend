import { useIsMine } from '@/features/auth/hooks'
import { Pill } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { usePatientMedications } from '../hooks'
import type { Medication } from '@/types/models'
import { canStop } from '../can-stop'
import { MedicationItem } from './medication-item'
import { StopMedicationDialog } from './stop-medication-dialog'

interface PatientMedicationsProps {
  patientId: string
}

// Todas as medicações do paciente. A prescrição nova nasce no atendimento.
export const PatientMedications = ({ patientId }: PatientMedicationsProps) => {
  // Só quem receitou suspende o remédio
  const isMine = useIsMine()
  const medications = usePatientMedications(patientId)
  const activeCount = medications.filter(({ active }) => active).length
  const [stopping, setStopping] = useState<Medication>()
  // Começa nas que estão em uso: é o que o vet quer ver primeiro
  const [onlyActive, setOnlyActive] = useState(activeCount > 0)
  const shown = onlyActive
    ? medications.filter(({ active }) => active)
    : medications

  if (medications.length === 0)
    return (
      <div className="bg-card shadow-card text-muted-foreground flex flex-col items-center gap-2 rounded-2xl px-6 py-12 text-center text-sm">
        <div className="bg-info-light text-info mb-2 flex size-12 items-center justify-center rounded-xl">
          <Pill className="size-6" />
        </div>
        <p className="text-foreground text-base font-bold">
          Nenhuma medicação prescrita
        </p>
        <p className="max-w-sm">
          Para prescrever, abra um atendimento e use o botão "Prescrever".
        </p>
      </div>
    )

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Filtro das medicações"
        className="flex gap-2"
      >
        <Button
          size="sm"
          variant={onlyActive ? 'secondary' : 'ghost'}
          aria-pressed={onlyActive}
          onClick={() => setOnlyActive(true)}
        >
          Em uso ({activeCount})
        </Button>
        <Button
          size="sm"
          variant={onlyActive ? 'ghost' : 'secondary'}
          aria-pressed={!onlyActive}
          onClick={() => setOnlyActive(false)}
        >
          Todas ({medications.length})
        </Button>
      </div>
      {shown.length === 0 ? (
        <p className="bg-card shadow-card text-muted-foreground rounded-2xl px-5 py-6 text-sm">
          Nenhuma medicação em uso agora.
        </p>
      ) : (
        <ul className="bg-card shadow-card divide-y rounded-2xl">
          {shown.map((medication) => (
            <MedicationItem
              key={medication.id}
              medication={medication}
              withVisitLink
              onStop={
                canStop(medication) && isMine(medication.userId)
                  ? () => setStopping(medication)
                  : undefined
              }
            />
          ))}
        </ul>
      )}
      <StopMedicationDialog
        medication={stopping}
        onClose={() => setStopping(undefined)}
      />
    </div>
  )
}
