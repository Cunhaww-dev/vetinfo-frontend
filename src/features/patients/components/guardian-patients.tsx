import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { EmptyPatients } from '@/components/illustrations/empty-illustrations'
import { Button } from '@/components/ui/button'
import { useGuardianPatients } from '../hooks'
import { PatientCard } from './patient-card'
import { PatientRow } from './patient-row'

interface GuardianPatientsProps {
  guardianId: string
}

// Os pacientes de um tutor, na tela do tutor
export const GuardianPatients = ({ guardianId }: GuardianPatientsProps) => {
  const patients = useGuardianPatients(guardianId)

  const newPatientButton = (
    <Button variant={patients.length ? 'outline' : 'default'} asChild>
      <Link to="/patients/new" search={{ guardianId }}>
        <Plus />
        Cadastrar paciente
      </Link>
    </Button>
  )

  return (
    <section className="mt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          Pacientes
          {patients.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {patients.length}
            </span>
          )}
        </h2>
        {patients.length > 0 && newPatientButton}
      </div>

      {patients.length === 0 ? (
        <div className="bg-card shadow-card rounded-2xl">
          <EmptyState
            illustration={<EmptyPatients />}
            title="Nenhum paciente deste tutor"
            description="Cadastre o paciente aqui e ele já fica ligado a este tutor."
            action={newPatientButton}
          />
        </div>
      ) : (
        <>
          {/* No celular, linhas compactas. Do tablet para cima, os cards. */}
          <ul className="bg-card shadow-card divide-y rounded-2xl sm:hidden">
            {patients.map((patient) => (
              <PatientRow key={patient.id} patient={patient} />
            ))}
          </ul>
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {patients.map((patient) => (
              <PatientCard key={patient.id} patient={patient} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
