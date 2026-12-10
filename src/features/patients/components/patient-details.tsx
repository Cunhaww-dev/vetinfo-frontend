import { Hint } from '@/components/hint'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  Cake,
  HeartHandshake,
  Mail,
  Mars,
  Microchip,
  Palette,
  PawPrint,
  Pencil,
  Phone,
  Share2,
  Trash2,
  UserRound,
  Venus,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { InfoRow, NotInformed } from '@/components/info-row'
import { Button } from '@/components/ui/button'
import { SpeciesIcon } from '@/components/species-icon'
import { formatAge, formatDate } from '@/lib/format'
import { maskPhone } from '@/lib/masks'
import type { Guardian } from '@/types/models'
import { useDeletePatient, usePatient } from '../hooks'
import { neuteredLabel, SEX_LABELS } from '../labels'
import { PatientPhoto } from './patient-photo'

interface PatientCoverProps {
  patientId: string
  // As abas da ficha: a rota monta, a capa só mostra na faixa branca
  tabs: ReactNode
}

// A capa da ficha, como o perfil do Minimals: o banner verde com a foto,
// o nome e as ações, e as abas numa faixa branca embaixo.
export const PatientCover = ({ patientId, tabs }: PatientCoverProps) => {
  const patient = usePatient(patientId)
  const navigate = useNavigate()
  const deletePatient = useDeletePatient()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <section className="bg-card shadow-card overflow-hidden rounded-2xl">
      {/* Sem overflow-hidden aqui: no computador, a foto desce até a faixa das abas */}
      <div className="from-brand-500 to-brand-700 relative h-64 bg-linear-135 md:h-56">
        {/* A silhueta da espécie, grande e quase apagada */}
        <div className="absolute inset-0 overflow-hidden">
          <SpeciesIcon
            species={patient.species.name}
            strokeWidth={1.5}
            className="absolute -top-6 right-10 size-56 rotate-12 text-white/10"
          />
          <SpeciesIcon
            species={patient.species.name}
            strokeWidth={1.5}
            className="absolute top-8 left-1/3 size-16 -rotate-12 text-white/8"
          />
        </div>

        <div className="absolute top-3 right-3 z-10 flex gap-1.5 md:top-4 md:right-4">
          {/* O pet com tutor dono é do tutor: o vet não apaga */}
          {!patient.hasOwnerAccount && (
            <Hint label="Apagar paciente">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Apagar o paciente"
                className="text-white hover:bg-white/15 hover:text-white"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 />
              </Button>
            </Hint>
          )}
          <Hint label="Compartilhar">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/15 hover:text-white"
              asChild
            >
              <Link
                to="/shares/new"
                search={{ patientId }}
                aria-label="Compartilhar o paciente"
              >
                <Share2 />
              </Link>
            </Button>
          </Hint>
          <Button className="text-brand-700 bg-white hover:bg-white/90" asChild>
            <Link to="/patients/$patientId/edit" params={{ patientId }}>
              <Pencil />
              Editar
            </Link>
          </Button>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 px-6 pb-5 text-center md:flex-row md:items-end md:gap-5 md:pb-0 md:text-left">
          <PatientPhoto
            patient={patient}
            className="ring-card size-24 rounded-full ring-4 md:size-32 md:translate-y-9"
            iconClassName="size-10 md:size-12"
          />
          <div className="min-w-0 text-white md:pb-6">
            <h1 className="truncate text-xl font-bold md:text-2xl">
              {patient.name}
            </h1>
            <p className="mt-0.5 truncate text-sm text-white/85">
              {patient.species.name}, {patient.breed.name} ·{' '}
              {formatAge(patient.birthDate)}
            </p>
            {patient.hasOwnerAccount && (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                <HeartHandshake className="size-3.5" />
                Tutor com conta no VetInfo
              </span>
            )}
          </div>
        </div>
      </div>

      {tabs}

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open)
          if (!open) deletePatient.reset()
        }}
        title={`Apagar ${patient.name}?`}
        description="O paciente some do app com os atendimentos, vacinas, medicações e anexos dele. Os códigos de compartilhamento que mostram o paciente param de funcionar. Os dados ficam guardados no banco, mas você não consegue desfazer pela tela."
        isPending={deletePatient.isPending}
        error={deletePatient.error}
        onConfirm={() =>
          deletePatient.mutate(patientId, {
            onSuccess: () => {
              toast.success('Paciente apagado')
              navigate({ to: '/patients', replace: true })
            },
          })
        }
      />
    </section>
  )
}

interface PatientSummaryProps {
  patientId: string
  // Os tutores vêm da rota: uma feature não importa a outra
  guardians: Guardian[]
  // O convite do tutor (ou o aviso de que ele já tem conta), montado pela rota
  ownerSlot?: ReactNode
}

// A aba "Resumo": os dados do paciente e o tutor
export const PatientSummary = ({
  patientId,
  guardians,
  ownerSlot,
}: PatientSummaryProps) => {
  const patient = usePatient(patientId)
  // A lista de tutores já está no cache. Não precisa de outra chamada.
  const guardian = guardians.find(({ id }) => id === patient.guardianId)

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="bg-card shadow-card animate-rise flex flex-col gap-4 rounded-2xl p-5 md:p-6">
        <h2 className="text-base font-bold">Dados do paciente</h2>
        <InfoRow icon={PawPrint} label="Espécie e raça">
          {`${patient.species.name}, ${patient.breed.name}`}
        </InfoRow>
        <InfoRow icon={patient.sex === 'female' ? Venus : Mars} label="Sexo">
          {SEX_LABELS[patient.sex]}
          <span className="text-muted-foreground font-normal">
            {', '}
            {neuteredLabel(patient).toLowerCase()}
          </span>
        </InfoRow>
        <InfoRow icon={Cake} label="Data de nascimento">
          {formatDate(patient.birthDate)}
          <span className="text-muted-foreground font-normal">
            {' '}
            ({formatAge(patient.birthDate)})
          </span>
        </InfoRow>
        <InfoRow icon={Palette} label="Pelagem">
          {patient.coatColor ?? <NotInformed />}
        </InfoRow>
        <InfoRow icon={Microchip} label="Microchip">
          {patient.microchip ?? <NotInformed />}
        </InfoRow>
      </section>

      <section
        className="bg-card shadow-card animate-rise flex flex-col gap-4 rounded-2xl p-5 md:p-6"
        style={{ animationDelay: '60ms' }}
      >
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
              <a href={`mailto:${guardian.email}`} className="hover:underline">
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
        {ownerSlot}
      </section>
    </div>
  )
}
