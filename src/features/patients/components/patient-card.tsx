import { Link } from '@tanstack/react-router'
import { Eye, MoreVertical, Pencil, User } from 'lucide-react'
import { useId } from 'react'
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

// O banner: um degradê verde da marca com a silhueta da espécie, bem clara
const Cover = ({ species }: { species: string }) => {
  const gradientId = useId()
  return (
    <div className="relative h-20 overflow-hidden">
      <svg
        className="absolute inset-0 size-full"
        preserveAspectRatio="none"
        viewBox="0 0 320 80"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-brand-500)" />
            <stop offset="1" stopColor="var(--color-brand-600)" />
          </linearGradient>
        </defs>
        <rect width="320" height="80" fill={`url(#${gradientId})`} />
        {/* Duas ondas claras, só para o fundo não ficar chapado */}
        <path
          d="M0 58c60-22 110 10 170-6s100-34 150-18v46H0Z"
          fill="white"
          opacity="0.08"
        />
        <path
          d="M0 70c70-14 130 8 200-4s90-20 120-12v26H0Z"
          fill="white"
          opacity="0.08"
        />
      </svg>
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
}

// O recorte embaixo da foto: a borda do card sobe em curva e abraça a foto
const Notch = () => (
  <svg
    viewBox="0 0 144 40"
    className="text-card absolute -top-8 left-1/2 h-10 w-36 -translate-x-1/2"
    aria-hidden="true"
  >
    <path
      d="M0 40V32c16 0 25-3 34-13C43 8 55 0 72 0s29 8 38 19c9 10 18 13 34 13v8Z"
      fill="currentColor"
    />
  </svg>
)

// O card do paciente. O card inteiro abre a ficha. O menu (⋮) fica por cima do link.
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
    <article className="bg-card shadow-card hover:shadow-hover relative overflow-hidden rounded-2xl transition-[box-shadow,translate] has-[a:hover]:-translate-y-0.5">
      <Cover species={patient.species.name} />

      <div className="relative flex flex-col items-center px-5 pb-4 text-center">
        <Notch />
        <PatientAvatar
          patient={patient}
          className="relative -mt-8 size-16 rounded-full"
          iconClassName="size-7"
        />
        <h3 className="mt-2 max-w-full truncate font-bold">
          {/* O link cobre o card todo (::after) */}
          <Link
            to="/patients/$patientId"
            params={{ patientId: patient.id }}
            className="focus-visible:after:ring-ring/50 outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3"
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
            className="absolute top-2 right-2 z-10 size-8 text-white hover:bg-white/20 hover:text-white"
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
