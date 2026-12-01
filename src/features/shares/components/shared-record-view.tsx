import {
  Cake,
  CalendarClock,
  ClipboardList,
  FileText,
  Image,
  Mars,
  Microchip,
  Palette,
  Pill,
  Syringe,
  Venus,
} from 'lucide-react'
import { useState } from 'react'
import { SpeciesIcon } from '@/components/species-icon'
import { StudentVisitBadge } from '@/components/student-badge'
import { VaccinationBadge } from '@/components/vaccination-badge'
import { fileUrl } from '@/lib/api-client'
import { formatScore, scaleMax } from '@/lib/body-condition'
import { formatSize } from '@/lib/files'
import {
  formatAge,
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/lib/format'
import { ROUTE_LABELS, type MedicationRoute } from '@/lib/medication-routes'
import { cn } from '@/lib/utils'
import type { SharedRecord } from '@/types/models'

type SharedPatient = SharedRecord['patients'][number]
type SharedVisit = SharedPatient['visits'][number]

// A página pública não importa as features do app (ela nem tem sessão).
// Por isso os rótulos dos sinais e do SOAP ficam aqui, curtos.
const VITALS: {
  name: Exclude<
    keyof SharedVisit['vitalSigns'],
    'bodyConditionScore' | 'bodyConditionScale'
  >
  label: string
  unit: string
}[] = [
  { name: 'weightKg', label: 'Peso', unit: 'kg' },
  { name: 'temperatureC', label: 'Temperatura', unit: '°C' },
  { name: 'heartRate', label: 'Freq. cardíaca', unit: 'bpm' },
  { name: 'respiratoryRate', label: 'Freq. respiratória', unit: 'mpm' },
]

const SOAP: { name: keyof SharedVisit['soap']; label: string }[] = [
  { name: 'subjective', label: 'O que o tutor contou' },
  { name: 'objective', label: 'Exame físico' },
  { name: 'assessment', label: 'Avaliação' },
  { name: 'plan', label: 'Plano e orientações' },
]

const SEX_LABELS = { male: 'Macho', female: 'Fêmea' }

interface SharedRecordViewProps {
  record: SharedRecord
}

export const SharedRecordView = ({ record }: SharedRecordViewProps) => {
  const [patientId, setPatientId] = useState(record.patients[0]?.id)
  const patient =
    record.patients.find(({ id }) => id === patientId) ?? record.patients[0]

  if (!patient)
    return (
      <p className="bg-card shadow-card text-muted-foreground rounded-2xl p-6 text-center text-sm">
        Nenhum paciente neste código agora. O tutor pode ter retirado a
        autorização.
      </p>
    )

  return (
    <div className="flex flex-col gap-5">
      {record.patients.length > 1 && (
        <div
          role="tablist"
          aria-label="Pacientes"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {record.patients.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={item.id === patient.id}
              onClick={() => setPatientId(item.id)}
              className={cn(
                'focus-visible:ring-ring/50 flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors outline-none focus-visible:ring-3',
                item.id === patient.id
                  ? 'border-brand-500 bg-brand-100 text-brand-600'
                  : 'bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              <SpeciesIcon species={item.species} className="size-4" />
              {item.name}
            </button>
          ))}
        </div>
      )}

      <PatientSummary patient={patient} />
      <VaccineCard patient={patient} />
      <VisitTimeline patient={patient} />
    </div>
  )
}

const PatientSummary = ({ patient }: { patient: SharedPatient }) => {
  const lastWeight = patient.visits.find(
    ({ vitalSigns }) => vitalSigns.weightKg != null,
  )
  const facts = [
    {
      icon: patient.sex === 'female' ? Venus : Mars,
      label: 'Sexo',
      value: `${SEX_LABELS[patient.sex]}, ${patient.neutered ? '' : 'não '}${patient.sex === 'female' ? 'castrada' : 'castrado'}`,
    },
    {
      icon: Cake,
      label: 'Nascimento',
      value: `${formatDate(patient.birthDate)} (${formatAge(patient.birthDate)})`,
    },
    patient.coatColor && {
      icon: Palette,
      label: 'Pelagem',
      value: patient.coatColor,
    },
    patient.microchip && {
      icon: Microchip,
      label: 'Microchip',
      value: patient.microchip,
    },
  ].filter((fact) => !!fact)

  return (
    <section className="bg-card shadow-card overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center gap-4 p-5 md:p-6">
        <div className="bg-brand-100 text-brand-600 flex size-16 shrink-0 items-center justify-center rounded-2xl">
          <SpeciesIcon species={patient.species} className="size-8" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">
            {patient.name}
          </h1>
          <p className="text-muted-foreground">
            {patient.species}, {patient.breed}
          </p>
        </div>
        {lastWeight && (
          <div className="bg-muted rounded-2xl px-4 py-3 text-right">
            <p className="text-muted-foreground text-xs">Último peso</p>
            <p className="text-xl font-extrabold">
              {formatNumber(lastWeight.vitalSigns.weightKg!)}{' '}
              <span className="text-muted-foreground text-sm font-normal">
                kg
              </span>
            </p>
            <p className="text-muted-foreground text-[11px]">
              {formatDate(lastWeight.visitedAt)}
            </p>
          </div>
        )}
      </div>
      <dl className="bg-muted/50 grid gap-4 border-t p-5 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <Icon className="text-muted-foreground size-4 shrink-0" />
            <div className="min-w-0">
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="truncate text-sm font-semibold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

const VaccineCard = ({ patient }: { patient: SharedPatient }) => {
  if (patient.vaccines.length === 0) return null

  // A próxima dose que ainda vai vencer vem primeiro, em destaque
  const today = new Date().toLocaleDateString('sv-SE')
  const next = patient.vaccines
    .filter(({ nextDoseAt }) => nextDoseAt)
    .sort((a, b) => a.nextDoseAt!.localeCompare(b.nextDoseAt!))
    .find(({ nextDoseAt }) => nextDoseAt! >= today)

  return (
    <section className="bg-card shadow-card rounded-3xl p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Syringe className="text-purple size-5" />
          Carteira de vacinas
        </h2>
        {next && (
          <p className="bg-purple-light text-purple flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
            <CalendarClock className="size-3.5" />
            Próxima: {next.name} em {formatDate(next.nextDoseAt!)}
          </p>
        )}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {patient.vaccines.map((vaccine, index) => (
          <li
            key={`${vaccine.name}-${vaccine.appliedAt}-${index}`}
            className="bg-muted/60 rounded-xl px-4 py-3"
          >
            <p className="font-bold">{vaccine.name}</p>
            <p className="text-muted-foreground text-xs">
              Aplicada em {formatDate(vaccine.appliedAt)}
              {vaccine.nextDoseAt &&
                ` · reforço em ${formatDate(vaccine.nextDoseAt)}`}
            </p>
            {(vaccine.manufacturer || vaccine.batch) && (
              <p className="text-muted-foreground text-xs">
                {[
                  vaccine.manufacturer,
                  vaccine.batch && `lote ${vaccine.batch}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

const VisitTimeline = ({ patient }: { patient: SharedPatient }) => (
  <section>
    <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
      <ClipboardList className="text-brand-600 size-5" />
      Atendimentos
      <span className="text-muted-foreground font-semibold">
        {patient.visits.length}
      </span>
    </h2>
    {patient.visits.length === 0 ? (
      <p className="bg-card shadow-card text-muted-foreground rounded-2xl p-5 text-sm">
        Nenhum atendimento registrado.
      </p>
    ) : (
      <ol className="border-grey-300 ml-2 flex flex-col gap-5 border-l-2 pl-6">
        {patient.visits.map((visit) => (
          <VisitEntry key={visit.id} visit={visit} />
        ))}
      </ol>
    )}
  </section>
)

const VisitEntry = ({ visit }: { visit: SharedVisit }) => {
  const vitals = VITALS.filter(({ name }) => visit.vitalSigns[name] != null)
  const score = visit.vitalSigns.bodyConditionScore
  const notes = SOAP.filter(({ name }) => visit.soap[name])

  return (
    <li className="relative">
      <span className="bg-brand-500 ring-background absolute top-5 -left-[33px] size-4 rounded-full ring-4" />
      <article className="bg-card shadow-card rounded-2xl p-5 md:p-6">
        <header className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold">{formatDateTime(visit.visitedAt)}</h3>
          {visit.type === 'vaccination' && <VaccinationBadge />}
          {visit.authorType === 'student' && <StudentVisitBadge />}
        </header>

        {(vitals.length > 0 || score != null) && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {vitals.map(({ name, label, unit }) => (
              <li key={name} className="bg-muted rounded-lg px-3 py-1.5">
                <span className="text-muted-foreground text-xs">{label} </span>
                <span className="text-sm font-bold">
                  {formatNumber(visit.vitalSigns[name]!)} {unit}
                </span>
              </li>
            ))}
            {score != null && (
              <li className="bg-muted rounded-lg px-3 py-1.5">
                <span className="text-muted-foreground text-xs">
                  Escore corporal{' '}
                </span>
                <span className="text-sm font-bold">
                  {formatScore(score)} de{' '}
                  {scaleMax(visit.vitalSigns.bodyConditionScale ?? '1-9')}
                </span>
              </li>
            )}
          </ul>
        )}

        {notes.length > 0 && (
          <div className="mt-4 flex flex-col gap-3">
            {notes.map(({ name, label }) => (
              <div key={name}>
                <h4 className="text-muted-foreground text-xs font-semibold">
                  {label}
                </h4>
                <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">
                  {visit.soap[name]}
                </p>
              </div>
            ))}
          </div>
        )}

        {visit.medications.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
              <Pill className="text-info size-4" />
              Medicações
            </h4>
            <ul className="flex flex-col gap-2">
              {visit.medications.map((medication, index) => (
                <li
                  key={`${medication.name}-${index}`}
                  className="bg-info-light/50 rounded-xl px-4 py-2.5 text-sm"
                >
                  <p className="font-semibold">{medication.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {medication.dosage} · {medication.frequency} ·{' '}
                    {ROUTE_LABELS[medication.route as MedicationRoute] ??
                      medication.route}
                    {' · '}
                    {medication.endDate
                      ? `de ${formatDate(medication.startDate)} a ${formatDate(medication.endDate)}`
                      : `desde ${formatDate(medication.startDate)}`}
                    {medication.continuousUse && ' · uso contínuo'}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {visit.attachments.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <h4 className="mb-2 text-sm font-bold">Anexos</h4>
            <ul className="grid gap-2 sm:grid-cols-2">
              {visit.attachments.map((attachment) => {
                const Icon = attachment.contentType.startsWith('image/')
                  ? Image
                  : FileText
                return (
                  <li key={attachment.id}>
                    <a
                      href={fileUrl(attachment.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:border-brand-500 focus-visible:ring-ring/50 flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors outline-none focus-visible:ring-3"
                    >
                      <Icon className="text-muted-foreground size-5 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">
                          {attachment.description ?? attachment.fileName}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {attachment.type} · {formatSize(attachment.sizeBytes)}
                        </span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </article>
    </li>
  )
}
