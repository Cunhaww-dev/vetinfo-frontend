import { Link } from '@tanstack/react-router'
import { Pencil, Plus, Syringe, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { Hint } from '@/components/hint'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import type { Vaccine } from '@/types/models'
import { useDeleteVaccine } from '../hooks'
import { nextDoseText, nextDoseTone } from '../next-dose'
import { VaccineFormDialog } from './vaccine-form-dialog'

interface VaccineListProps {
  vaccines: Vaccine[]
  patientId: string
  birthDate: string
  // No atendimento: a vacina nova fica ligada a ele, com a data dele
  visitId?: string
  visitDate?: string
  title: string
  emptyText: string
  // false = sem o botão "Registrar vacina" (a página já tem o form)
  canAdd?: boolean
  // false = sem a lixeira. A vacina de um atendimento finalizado não sai.
  canDelete?: boolean
}

// A carteira de vacinas (ficha do paciente) e as vacinas do atendimento
export const VaccineList = ({
  vaccines,
  patientId,
  birthDate,
  visitId,
  visitDate,
  title,
  emptyText,
  canAdd = true,
  canDelete = true,
}: VaccineListProps) => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Vaccine>()
  const [deleting, setDeleting] = useState<Vaccine>()
  const deleteVaccine = useDeleteVaccine()

  const openForm = (vaccine?: Vaccine) => {
    setEditing(vaccine)
    setOpen(true)
  }

  return (
    <section className="bg-card shadow-card rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <h2 className="text-base font-bold">
          {title}
          {vaccines.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {vaccines.length}
            </span>
          )}
        </h2>
        {canAdd && (
          <Button variant="outline" size="sm" onClick={() => openForm()}>
            <Plus />
            Registrar vacina
          </Button>
        )}
      </div>

      {vaccines.length === 0 ? (
        <div className="text-muted-foreground flex items-center gap-3 px-5 py-5 text-sm md:px-6">
          <Syringe className="size-4 shrink-0" />
          {emptyText}
        </div>
      ) : (
        <ul className="mt-2 divide-y">
          {vaccines.map((vaccine) => (
            <li
              key={vaccine.id}
              className="flex items-start gap-4 px-5 py-4 md:px-6"
            >
              <div className="bg-purple-light text-purple flex size-9 shrink-0 items-center justify-center rounded-lg">
                <Syringe className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {vaccine.name}
                  {vaccine.nextDoseAt && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${nextDoseTone(vaccine.nextDoseAt)}`}
                    >
                      {nextDoseText(vaccine.nextDoseAt)}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-sm">
                  Aplicada em {formatDate(vaccine.appliedAt)}
                  {vaccine.nextDoseAt && (
                    <span className="text-muted-foreground">
                      {' · '}próxima dose em {formatDate(vaccine.nextDoseAt)}
                    </span>
                  )}
                </p>
                {(vaccine.manufacturer || vaccine.batch || !visitId) && (
                  <p className="text-muted-foreground mt-1 text-xs">
                    {[
                      vaccine.manufacturer,
                      vaccine.batch && `lote ${vaccine.batch}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    {!visitId &&
                      (vaccine.visitId ? (
                        <>
                          {(vaccine.manufacturer || vaccine.batch) && ' · '}
                          <Link
                            to="/visits/$visitId"
                            params={{ visitId: vaccine.visitId }}
                            className="text-brand-600 hover:underline"
                          >
                            Ver atendimento
                          </Link>
                        </>
                      ) : (
                        <>
                          {(vaccine.manufacturer || vaccine.batch) && ' · '}
                          Registrada sem atendimento
                        </>
                      ))}
                  </p>
                )}
                {vaccine.notes && (
                  <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
                    {vaccine.notes}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                {canDelete && (
                  <Hint label="Apagar">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Apagar ${vaccine.name}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleting(vaccine)}
                    >
                      <Trash2 />
                    </Button>
                  </Hint>
                )}
                <Hint label="Editar">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Editar ${vaccine.name}`}
                    onClick={() => openForm(vaccine)}
                  >
                    <Pencil />
                  </Button>
                </Hint>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (open) return
          setDeleting(undefined)
          deleteVaccine.reset()
        }}
        title={`Apagar a vacina ${deleting?.name ?? ''}?`}
        description="A vacina some da carteira, do lembrete de doses e do compartilhamento. Ela fica guardada no banco."
        isPending={deleteVaccine.isPending}
        error={deleteVaccine.error}
        onConfirm={() =>
          deleting &&
          deleteVaccine.mutate(deleting.id, {
            onSuccess: () => {
              toast.success('Vacina apagada')
              setDeleting(undefined)
            },
          })
        }
      />

      <VaccineFormDialog
        patientId={patientId}
        birthDate={birthDate}
        visitId={visitId}
        defaultDate={visitDate}
        vaccine={editing}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  )
}
