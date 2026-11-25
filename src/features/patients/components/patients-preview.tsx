import { Link } from '@tanstack/react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { EmptyPatients } from '@/components/illustrations/empty-illustrations'
import { Button } from '@/components/ui/button'
import type { Guardian } from '@/types/models'
import { usePatients } from '../hooks'
import { PatientCard } from './patient-card'

const PREVIEW_SIZE = 6

interface PatientsPreviewProps {
  // Os tutores vêm da rota: uma feature não importa a outra
  guardians: Guardian[]
}

// Os últimos pacientes cadastrados, na home. A API devolve a lista por
// nome, então a ordem por data do cadastro (createdAt) é feita aqui.
export const PatientsPreview = ({ guardians }: PatientsPreviewProps) => {
  const patients = usePatients()
  // O texto ISO da data compara direto: o maior é o mais novo
  const newestFirst = [...patients].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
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
        // No celular, um carrossel: o card seguinte aparece pela metade e
        // mostra que dá para arrastar. Do tablet para cima, a grade.
        <div className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {newestFirst.slice(0, PREVIEW_SIZE).map((patient) => (
            <div
              key={patient.id}
              className="w-[78%] shrink-0 snap-start scroll-ml-4 sm:w-auto"
            >
              <PatientCard
                patient={patient}
                guardianName={
                  patient.guardianId
                    ? (guardianNames.get(patient.guardianId) ?? null)
                    : null
                }
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
