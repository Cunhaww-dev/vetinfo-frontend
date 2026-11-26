import { Hint } from '@/components/hint'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  Cake,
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
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { InfoRow, NotInformed } from '@/components/info-row'
import { Button } from '@/components/ui/button'
import { formatAge, formatDate } from '@/lib/format'
import { maskPhone } from '@/lib/masks'
import type { Guardian } from '@/types/models'
import { useDeletePatient, usePatient } from '../hooks'
import { neuteredLabel, SEX_LABELS } from '../labels'
import { PatientPhoto } from './patient-photo'

interface PatientDetailsProps {
  patientId: string
  // Os tutores vêm da rota: uma feature não importa a outra
  guardians: Guardian[]
}

export const PatientDetails = ({
  patientId,
  guardians,
}: PatientDetailsProps) => {
  const patient = usePatient(patientId)
  // A lista de tutores já está no cache. Não precisa de outra chamada.
  const guardian = guardians.find(({ id }) => id === patient.guardianId)
  const navigate = useNavigate()
  const deletePatient = useDeletePatient()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card flex flex-wrap items-center gap-4 rounded-2xl p-5 md:p-6">
        <PatientPhoto patient={patient} />
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">Paciente</p>
          <h1 className="truncate text-[22px] leading-tight font-extrabold tracking-tight">
            {patient.name}
          </h1>
        </div>
        {/* No celular, os botões ganham uma linha só deles e o título não é cortado */}
        <div className="flex w-full justify-end gap-2 sm:w-auto">
          <Hint label="Apagar paciente">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Apagar o paciente"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
            </Button>
          </Hint>
          <Button variant="outline" asChild>
            <Link to="/shares/new" search={{ patientId }}>
              <Share2 />
              Compartilhar
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/patients/$patientId/edit" params={{ patientId }}>
              <Pencil />
              Editar
            </Link>
          </Button>
        </div>
      </div>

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

      <div className="grid gap-5 md:grid-cols-2">
        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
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
