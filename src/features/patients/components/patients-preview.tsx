import { Link } from '@tanstack/react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { EmptyPatients } from '@/components/illustrations/empty-illustrations'
import { Button } from '@/components/ui/button'
import type { Catalog, Guardian } from '@/types/models'
import { usePatients } from '../hooks'
import { PatientCard } from './patient-card'

const PREVIEW_SIZE = 6

interface PatientsPreviewProps {
  // O catálogo e os tutores vêm da rota: uma feature não importa a outra
  catalog: Catalog
  guardians: Guardian[]
}

// Os primeiros pacientes, na home. A API não tem data de criação,
// então a ordem é a da lista (por nome). Ver o backlog do backend.
export const PatientsPreview = ({
  catalog,
  guardians,
}: PatientsPreviewProps) => {
  const patients = usePatients()
  const guardianNames = new Map(guardians.map((g) => [g.id, g.name]))

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          Meus pacientes
          {patients.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {patients.length}
            </span>
          )}
        </h2>
        {patients.length > PREVIEW_SIZE && (
          <Link
            to="/patients"
            className="text-brand-600 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            Ver todos
            <ChevronRight className="size-4" />
          </Link>
        )}
      </div>

      {patients.length === 0 ? (
        <div className="bg-card shadow-card rounded-2xl">
          <EmptyState
            illustration={<EmptyPatients />}
            title="Nenhum paciente ainda"
            description="Cadastre o primeiro paciente. Depois, registre os atendimentos na ficha dele."
            action={
              <Button asChild>
                <Link to="/patients/new">
                  <Plus />
                  Cadastrar paciente
                </Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {patients.slice(0, PREVIEW_SIZE).map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              breedInfo={catalog.byBreedId.get(patient.breedId)}
              guardianName={
                patient.guardianId
                  ? (guardianNames.get(patient.guardianId) ?? null)
                  : null
              }
            />
          ))}
        </div>
      )}
    </section>
  )
}
