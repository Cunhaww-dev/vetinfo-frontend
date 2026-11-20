import { TriangleAlert } from 'lucide-react'
import { LogoMark } from '@/components/logo-mark'
import { formatAge, formatDate } from '@/lib/format'
import { ROUTE_LABELS } from '@/lib/medication-routes'
import { maskPhone } from '@/lib/masks'
import type { Medication } from '@/types/models'

// Os dados vêm da rota (paciente, tutor e vet): uma feature não importa outra
export interface PrescriptionProps {
  medications: Medication[]
  visitedAt: string
  vet: { name: string; crmv: string | null; isStudent: boolean }
  patient: {
    name: string
    species: string
    breed: string
    sex: 'male' | 'female'
    birthDate: string
    weightKg: number | null
  }
  guardian?: {
    name: string
    phone: string
    // "Rua X, 10, Centro, Rio de Janeiro/RJ"
    address: string | null
  }
}

const period = ({ startDate, endDate, continuousUse }: Medication) => {
  if (continuousUse) return 'uso contínuo'
  if (!endDate) return `a partir de ${formatDate(startDate)}`
  const days =
    Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1
  return `por ${days} ${days === 1 ? 'dia' : 'dias'} (${formatDate(startDate)} a ${formatDate(endDate)})`
}

// A receita no formato de papel A4. Na impressão, só ela aparece: a sidebar,
// o header e os botões têm print:hidden.
export const Prescription = ({
  medications,
  visitedAt,
  vet,
  patient,
  guardian,
}: PrescriptionProps) => (
  <article className="bg-card shadow-card mx-auto flex min-h-[1000px] max-w-[794px] flex-col rounded-2xl p-10 print:min-h-0 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
    {vet.isStudent && (
      <p className="bg-warning-light text-warning-dark mb-6 flex items-start gap-2 rounded-lg px-4 py-3 text-[13px] print:hidden">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        Sua conta é de estudante. A receita precisa da assinatura de um
        médico-veterinário com CRMV ativo.
      </p>
    )}

    <header className="border-brand-500 flex items-start justify-between gap-6 border-b-2 pb-5">
      <div className="min-w-0 flex-1">
        <p className="font-heading text-2xl font-extrabold">{vet.name}</p>
        <p className="text-muted-foreground text-sm">
          {vet.crmv ? `Medicina veterinária · ${vet.crmv}` : 'Estudante'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <LogoMark className="h-9 w-10" />
        <p className="font-heading text-lg font-extrabold">
          <span className="text-brand-500">VET</span>
          <span className="text-amber-500">INFO</span>
        </p>
      </div>
    </header>

    <h1 className="mt-6 text-center text-xl font-extrabold tracking-[0.2em] uppercase">
      Receituário
    </h1>

    <dl className="bg-muted/60 mt-6 grid gap-x-6 gap-y-2 rounded-xl p-4 text-sm sm:grid-cols-2 print:bg-transparent print:p-0">
      <div>
        <dt className="text-muted-foreground text-xs">Paciente</dt>
        <dd className="font-semibold">
          {patient.name} · {patient.species}, {patient.breed}
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs">Sexo, idade e peso</dt>
        <dd className="font-semibold">
          {patient.sex === 'female' ? 'Fêmea' : 'Macho'},{' '}
          {formatAge(patient.birthDate).toLowerCase()}
          {patient.weightKg != null &&
            `, ${patient.weightKg.toLocaleString('pt-BR')} kg`}
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs">Tutor</dt>
        <dd className="font-semibold">
          {guardian
            ? `${guardian.name} · ${maskPhone(guardian.phone)}`
            : 'Sem tutor'}
        </dd>
      </div>
      {guardian?.address && (
        <div>
          <dt className="text-muted-foreground text-xs">Endereço</dt>
          <dd className="font-semibold">{guardian.address}</dd>
        </div>
      )}
    </dl>

    <ol className="mt-8 flex flex-col gap-6">
      {medications.map((medication, index) => (
        <li key={medication.id} className="flex gap-4">
          <span className="font-heading text-brand-600 text-lg font-extrabold">
            {index + 1}.
          </span>
          <div className="min-w-0 flex-1 border-b border-dashed pb-5">
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-base font-bold">{medication.name}</span>
              <span className="text-muted-foreground text-xs font-semibold uppercase">
                Uso {ROUTE_LABELS[medication.route].toLowerCase()}
              </span>
            </p>
            <p className="mt-1 text-[15px]">
              {medication.dosage}, {medication.frequency.toLowerCase()},{' '}
              {period(medication)}.
            </p>
            {medication.notes && (
              <p className="text-muted-foreground mt-1 text-sm">
                {medication.notes}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>

    <footer className="mt-auto pt-20">
      <div className="mx-auto w-72 border-t border-gray-800 pt-2 text-center text-sm">
        <p className="font-semibold">{vet.name}</p>
        {vet.crmv && <p className="text-muted-foreground">{vet.crmv}</p>}
      </div>
      <p className="text-muted-foreground mt-8 text-center text-xs">
        Emitida em {formatDate(visitedAt)} pelo VetInfo, prontuário digital
      </p>
    </footer>
  </article>
)
