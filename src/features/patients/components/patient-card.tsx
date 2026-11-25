import { Link } from '@tanstack/react-router'
import { Eye, MoreVertical, Pencil, User } from 'lucide-react'
import { SpeciesIcon } from '@/components/species-icon'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatAge } from '@/lib/format'
import type { Patient } from '@/types/models'
import { SEX_LABELS } from '../labels'
import { PatientAvatar } from './patient-avatar'

interface PatientCardProps {
  patient: Patient
  // undefined = não mostra a linha do tutor (a tela já é do tutor)
  guardianName?: string | null
}

// O banner: um degradê verde reto, com a silhueta da espécie bem clara
const Cover = ({ species }: { species: string }) => (
  <div className="from-brand-500 to-brand-600 relative h-20 overflow-hidden bg-linear-to-br">
    <SpeciesIcon
      species={species}
      strokeWidth={1.5}
      className="absolute -top-3 right-8 size-24 rotate-12 text-white/20"
    />
    <SpeciesIcon
      species={species}
      strokeWidth={1.5}
      className="absolute top-6 left-4 size-10 -rotate-12 text-white/10"
    />
  </div>
)

// O card do paciente. No computador, o card inteiro abre a ficha. No celular,
// um toque sem querer abriria a ficha ao rolar a lista: lá só o menu (⋮) abre.
export const PatientCard = ({ patient, guardianName }: PatientCardProps) => {
  const facts = [
    { label: 'Idade', value: formatAge(patient.birthDate) },
    { label: 'Sexo', value: SEX_LABELS[patient.sex] },
    {
      label: patient.sex === 'female' ? 'Castrada' : 'Castrado',
      value: patient.neutered ? 'Sim' : 'Não',
    },
  ]

  return (
    <article className="bg-card shadow-card md:hover:shadow-hover relative overflow-hidden rounded-2xl transition-[box-shadow,translate] md:has-[a:hover]:-translate-y-0.5">
      <Cover species={patient.species.name} />

      <div className="flex flex-col items-center px-5 pb-4 text-center">
        {/* A borda grossa da cor do card faz o banner parecer contornar a foto */}
        <PatientAvatar
          patient={patient}
          className="ring-card relative -mt-9 size-16 rounded-full ring-[6px]"
          iconClassName="size-7"
        />
        <h3 className="mt-2 max-w-full truncate font-bold">
          {/* No computador, o link cobre o card todo (::after) */}
          <Link
            to="/patients/$patientId"
            params={{ patientId: patient.id }}
            className="focus-visible:after:ring-ring/50 outline-none focus-visible:after:ring-3 max-md:pointer-events-none md:after:absolute md:after:inset-0 md:after:rounded-2xl"
          >
            {patient.name}
          </Link>
        </h3>
        <p className="text-muted-foreground max-w-full truncate text-[13px]">
          {patient.species.name}, {patient.breed.name}
        </p>
        {guardianName !== undefined && (
          <p className="text-muted-foreground mt-1.5 flex max-w-full items-center gap-1.5 text-[13px]">
            <User className="size-3.5 shrink-0" />
            <span className="truncate">{guardianName ?? 'Sem tutor'}</span>
          </p>
        )}
      </div>

      <dl className="grid grid-cols-3 border-t border-dashed py-3 text-center">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-0.5 text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Ações de ${patient.name}`}
            className="absolute top-2 right-2 z-10 size-10 text-white hover:bg-white/20 hover:text-white md:size-8"
          >
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/patients/$patientId" params={{ patientId: patient.id }}>
              <Eye />
              Ver ficha
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              to="/patients/$patientId/edit"
              params={{ patientId: patient.id }}
            >
              <Pencil />
              Editar
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </article>
  )
}
