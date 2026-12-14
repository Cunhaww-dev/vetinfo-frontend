import { useIsMine } from '@/features/auth/hooks'
import { Link } from '@tanstack/react-router'
import { FileText, Pill, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import type { Medication } from '@/types/models'
import { useDeleteMedication, useVisitMedications } from '../hooks'
import { MedicationFormDialog } from './medication-form-dialog'
import { canStop } from '../can-stop'
import { MedicationItem } from './medication-item'
import { StopMedicationDialog } from './stop-medication-dialog'

interface VisitMedicationsProps {
  visitId: string
  // Finalizado: só leitura. Não prescreve, não edita, não apaga.
  // Só o "Encerrar uso" do uso contínuo continua valendo.
  finished: boolean
}

// As prescrições do atendimento, na tela do atendimento
export const VisitMedications = ({
  visitId,
  finished,
}: VisitMedicationsProps) => {
  // Só quem receitou suspende o remédio
  const isMine = useIsMine()
  const medications = useVisitMedications(visitId)
  const [open, setOpen] = useState(false)
  // undefined = prescrição nova
  const [editing, setEditing] = useState<Medication>()
  const [deleting, setDeleting] = useState<Medication>()
  const [stopping, setStopping] = useState<Medication>()
  const deleteMedication = useDeleteMedication()

  const openForm = (medication?: Medication) => {
    setEditing(medication)
    setOpen(true)
  }

  return (
    <section className="bg-card shadow-card rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <h2 className="text-base font-bold">
          Medicações
          {medications.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {medications.length}
            </span>
          )}
        </h2>
        <div className="flex gap-2">
          {medications.length > 0 && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/visits/$visitId/prescription" params={{ visitId }}>
                <FileText />
                Receita
              </Link>
            </Button>
          )}
          {!finished && (
            <Button variant="outline" size="sm" onClick={() => openForm()}>
              <Plus />
              Prescrever
            </Button>
          )}
        </div>
      </div>

      {medications.length === 0 ? (
        <div className="text-muted-foreground flex items-center gap-3 px-5 py-5 text-sm md:px-6">
          <Pill className="size-4 shrink-0" />
          Nenhuma medicação prescrita neste atendimento.
        </div>
      ) : (
        <ul className="mt-2 divide-y">
          {medications.map((medication) => (
            <MedicationItem
              key={medication.id}
              medication={medication}
              onEdit={finished ? undefined : () => openForm(medication)}
              onDelete={finished ? undefined : () => setDeleting(medication)}
              onStop={
                canStop(medication) && isMine(medication.userId)
                  ? () => setStopping(medication)
                  : undefined
              }
            />
          ))}
        </ul>
      )}

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (open) return
          setDeleting(undefined)
          deleteMedication.reset()
        }}
        title={`Apagar ${deleting?.name ?? 'a medicação'}?`}
        description="A medicação some do atendimento, da ficha e do compartilhamento. Ela fica guardada no banco."
        isPending={deleteMedication.isPending}
        error={deleteMedication.error}
        onConfirm={() =>
          deleting &&
          deleteMedication.mutate(deleting.id, {
            onSuccess: () => {
              toast.success('Medicação apagada')
              setDeleting(undefined)
            },
          })
        }
      />

      <StopMedicationDialog
        medication={stopping}
        onClose={() => setStopping(undefined)}
      />

      <MedicationFormDialog
        visitId={visitId}
        medication={editing}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  )
}
