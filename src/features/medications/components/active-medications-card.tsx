import { Link } from '@tanstack/react-router'
import { ChevronRight, Pill, Repeat } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { usePatientMedications } from '../hooks'

// No resumo do paciente: os remédios que ele toma agora, à vista
export const ActiveMedicationsCard = ({ patientId }: { patientId: string }) => {
  const active = usePatientMedications(patientId).filter(({ active }) => active)

  return (
    <section className="bg-card shadow-card flex flex-col gap-3 rounded-2xl p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">
          Em uso agora
          {active.length > 0 && (
            <span className="text-muted-foreground ml-2 font-semibold">
              {active.length}
            </span>
          )}
        </h2>
        <Link
          to="/patients/$patientId"
          params={{ patientId }}
          search={{ tab: 'medications' }}
          className="text-brand-600 inline-flex items-center gap-0.5 text-sm font-semibold hover:underline"
        >
          Ver medicações
          <ChevronRight className="size-4" />
        </Link>
      </div>

      {active.length === 0 ? (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <Pill className="size-4 shrink-0" />
          Nenhum remédio em uso.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {active.map((medication) => (
            <li key={medication.id}>
              <Link
                to="/visits/$visitId"
                params={{ visitId: medication.visitId }}
                className="hover:bg-muted flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3.5 py-2.5 transition-colors"
              >
                <Pill className="text-info size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{medication.name}</span>
                  <span className="text-muted-foreground block text-[13px]">
                    {medication.dosage} · {medication.frequency}
                  </span>
                </span>
                {medication.continuousUse ? (
                  <span className="bg-purple-light text-purple inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
                    <Repeat className="size-3" />
                    Contínuo
                  </span>
                ) : (
                  medication.endDate && (
                    <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-semibold">
                      até {formatDate(medication.endDate).slice(0, 5)}
                    </span>
                  )
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
