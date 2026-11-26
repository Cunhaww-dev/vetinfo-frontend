import { Hint } from '@/components/hint'
import { Link } from '@tanstack/react-router'
import { CalendarRange, Pencil, Repeat, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import type { Medication } from '@/types/models'
import { ROUTE_LABELS } from '@/lib/medication-routes'

const period = ({ startDate, endDate }: Medication) =>
  endDate
    ? `${formatDate(startDate)} a ${formatDate(endDate)}`
    : `Desde ${formatDate(startDate)}, sem término`

interface MedicationItemProps {
  medication: Medication
  onEdit?: () => void
  onDelete?: () => void
  // Na ficha do paciente, o item leva para o atendimento da prescrição
  withVisitLink?: boolean
}

export const MedicationItem = ({
  medication,
  onEdit,
  onDelete,
  withVisitLink,
}: MedicationItemProps) => (
  <li className="flex items-start gap-4 px-5 py-4 md:px-6">
    <div className="min-w-0 flex-1">
      <p className="flex flex-wrap items-center gap-2 font-bold">
        {medication.name}
        {medication.active ? (
          <span className="bg-success-light text-success-dark rounded-md px-2 py-0.5 text-xs font-semibold">
            Em uso
          </span>
        ) : (
          <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-semibold">
            Encerrada
          </span>
        )}
        {medication.continuousUse && (
          <span className="bg-purple-light text-purple inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
            <Repeat className="size-3" />
            Uso contínuo
          </span>
        )}
      </p>
      <p className="mt-0.5 text-sm">
        {medication.dosage} · {medication.frequency} ·{' '}
        {ROUTE_LABELS[medication.route]}
      </p>
      <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
        <CalendarRange className="size-3.5" />
        {period(medication)}
        {withVisitLink && (
          <>
            {' · '}
            <Link
              to="/visits/$visitId"
              params={{ visitId: medication.visitId }}
              className="text-brand-600 hover:underline"
            >
              Ver atendimento
            </Link>
          </>
        )}
      </p>
      {medication.notes && (
        <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
          {medication.notes}
        </p>
      )}
    </div>
    <div className="flex shrink-0 gap-1">
      {onDelete && (
        <Hint label="Apagar">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Apagar ${medication.name}`}
            className="text-muted-foreground hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
        </Hint>
      )}
      {onEdit && (
        <Hint label="Editar">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${medication.name}`}
            onClick={onEdit}
          >
            <Pencil />
          </Button>
        </Hint>
      )}
    </div>
  </li>
)
