import { Link } from '@tanstack/react-router'
import {
  Cake,
  Mail,
  Mars,
  Microchip,
  Palette,
  PawPrint,
  Pencil,
  Phone,
  UserRound,
  Venus,
} from 'lucide-react'
import { InfoRow, NotInformed } from '@/components/info-row'
import { SpeciesIcon } from '@/components/species-icon'
import { Button } from '@/components/ui/button'
import { formatAge, formatDate } from '@/lib/format'
import { maskPhone } from '@/lib/masks'
import type { Catalog, Guardian } from '@/types/models'
import { usePatient } from '../hooks'
import { neuteredLabel, SEX_LABELS } from '../labels'

interface PatientDetailsProps {
  patientId: string
  // O catálogo e os tutores vêm da rota: uma feature não importa a outra
  catalog: Catalog
  guardians: Guardian[]
}

export const PatientDetails = ({
  patientId,
  catalog,
  guardians,
}: PatientDetailsProps) => {
  const patient = usePatient(patientId)
  const breedInfo = catalog.byBreedId.get(patient.breedId)
  // A lista de tutores já está no cache. Não precisa de outra chamada.
  const guardian = guardians.find(({ id }) => id === patient.guardianId)

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card flex flex-wrap items-center gap-4 rounded-2xl p-5 md:p-6">
        <div className="bg-brand-100 text-brand-600 flex size-14 shrink-0 items-center justify-center rounded-xl">
          <SpeciesIcon
            species={breedInfo?.species.name ?? ''}
            className="size-7"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">Paciente</p>
          <h1 className="truncate text-[22px] leading-tight font-extrabold tracking-tight">
            {patient.name}
          </h1>
        </div>
        <Button variant="outline" asChild>
          <Link to="/patients/$patientId/edit" params={{ patientId }}>
            <Pencil />
            Editar
          </Link>
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
          <h2 className="text-base font-bold">Dados do paciente</h2>
          <InfoRow icon={PawPrint} label="Espécie e raça">
            {breedInfo
              ? `${breedInfo.species.name}, ${breedInfo.breed.name}`
              : 'Raça não encontrada'}
          </InfoRow>
          <InfoRow icon={patient.sex === 'female' ? Venus : Mars} label="Sexo">
            {SEX_LABELS[patient.sex]}
            <span className="text-muted-foreground font-normal">
              {', '}
              {neuteredLabel(patient).toLowerCase()}
            </span>
          </InfoRow>
          <InfoRow icon={Cake} label="Data de nascimento">
            {patient.birthDate ? (
              <>
                {formatDate(patient.birthDate)}
                <span className="text-muted-foreground font-normal">
                  {' '}
                  ({formatAge(patient.birthDate)})
                </span>
              </>
            ) : (
              <NotInformed />
            )}
          </InfoRow>
          <InfoRow icon={Palette} label="Pelagem">
            {patient.coatColor ?? <NotInformed />}
          </InfoRow>
          <InfoRow icon={Microchip} label="Microchip">
            {patient.microchip ?? <NotInformed />}
          </InfoRow>
        </section>

        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
          <h2 className="text-base font-bold">Tutor</h2>
          {guardian ? (
            <>
              <InfoRow icon={UserRound} label="Nome">
                <Link
                  to="/guardians/$guardianId"
                  params={{ guardianId: guardian.id }}
                  className="text-brand-600 hover:underline"
                >
                  {guardian.name}
                </Link>
              </InfoRow>
              <InfoRow icon={Phone} label="Telefone">
                <a href={`tel:${guardian.phone}`} className="hover:underline">
                  {maskPhone(guardian.phone)}
                </a>
              </InfoRow>
              <InfoRow icon={Mail} label="E-mail">
                <a
                  href={`mailto:${guardian.email}`}
                  className="hover:underline"
                >
                  {guardian.email}
                </a>
              </InfoRow>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-start justify-center gap-3">
              <p className="text-muted-foreground">
                Este paciente não tem tutor.
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/patients/$patientId/edit" params={{ patientId }}>
                  Escolher tutor
                </Link>
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
