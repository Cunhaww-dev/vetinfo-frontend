import { Hint } from '@/components/hint'
import { Link } from '@tanstack/react-router'
import { Eye, MoreVertical, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types/models'

interface PatientActionsProps {
  patient: Pick<Patient, 'id' | 'name'>
  className?: string
}

// O menu (⋮) do paciente: no celular, é o único jeito de abrir a ficha
export const PatientActions = ({ patient, className }: PatientActionsProps) => (
  <DropdownMenu>
    <Hint label="Ações">
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Ações de ${patient.name}`}
          className={cn('size-10 md:size-8', className)}
        >
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
    </Hint>
    <DropdownMenuContent align="end">
      <DropdownMenuItem asChild>
        <Link to="/patients/$patientId" params={{ patientId: patient.id }}>
          <Eye />
          Ver ficha
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/patients/$patientId/edit" params={{ patientId: patient.id }}>
          <Pencil />
          Editar
        </Link>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
