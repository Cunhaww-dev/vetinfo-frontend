import { History } from 'lucide-react'
import { formatDate, formatDateTime } from '@/lib/format'
import type { PatientChange } from '@/types/models'

type Field = PatientChange['changes'][number]['field']
type Value = PatientChange['changes'][number]['from']

const LABELS: Record<Field, string> = {
  name: 'Nome',
  sex: 'Sexo',
  neutered: 'Castrado',
  coatColor: 'Pelagem',
  birthDate: 'Nascimento',
  microchip: 'Microchip',
  breed: 'Raça',
  guardianId: 'Tutor da clínica',
  photo: 'Foto',
}

// O valor do jeito que a pessoa lê. O tutor vem só pelo id: mostra que mudou.
const show = (field: Field, value: Value) => {
  if (value === null || value === '') return 'vazio'
  if (field === 'sex') return value === 'male' ? 'Macho' : 'Fêmea'
  if (field === 'neutered') return value ? 'Sim' : 'Não'
  if (field === 'photo') return value ? 'com foto' : 'sem foto'
  if (field === 'birthDate') return formatDate(String(value))
  if (field === 'guardianId') return 'outro tutor'
  return String(value)
}

// Quem mudou os dados do pet, e o quê. Vários vets (e o tutor) mexem no mesmo pet.
export const ChangeHistory = ({ changes }: { changes: PatientChange[] }) => (
  <section className="bg-card shadow-card rounded-2xl p-5 md:p-6">
    <h2 className="mb-4 flex items-center gap-2 text-base font-bold">
      <History className="text-brand-500 size-5" />
      Histórico de alterações
    </h2>
    {changes.length === 0 ? (
      <p className="text-muted-foreground text-sm">
        Ninguém mudou os dados do pet depois do cadastro.
      </p>
    ) : (
      <ol className="flex flex-col gap-4">
        {changes.map((change) => (
          <li key={change.id} className="border-brand-200 border-l-2 pl-4">
            <p className="text-sm font-semibold">
              {change.user.name}
              <span className="text-muted-foreground font-normal">
                {' '}
                em {formatDateTime(change.changedAt)}
              </span>
            </p>
            <ul className="text-muted-foreground mt-1 text-[13px]">
              {change.changes.map(({ field, from, to }) => (
                <li key={field}>
                  {LABELS[field]}: {show(field, from)} →{' '}
                  <span className="text-foreground font-medium">
                    {show(field, to)}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    )}
  </section>
)
