import {
  ClipboardList,
  FileText,
  Pill,
  Scale,
  Stethoscope,
  Syringe,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { fileUrl } from '@/lib/api-client'
import { formatDate, formatDateTime } from '@/lib/format'
import { formatSize } from '@/lib/files'
import { formatCrmv } from '@/features/auth/crmv'
import type { PetRecord, PetVisitSummary } from '@/types/models'

const Block = ({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) => (
  <div>
    <p className="text-muted-foreground mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
      {icon}
      {title}
    </p>
    {children}
  </div>
)

const VisitCard = ({ visit }: { visit: PetVisitSummary }) => {
  const isVaccination = visit.type === 'vaccination'
  const Icon = isVaccination ? Syringe : Stethoscope

  return (
    <li className="bg-card shadow-card rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="bg-brand-100 text-brand-600 flex size-11 shrink-0 items-center justify-center rounded-xl">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {isVaccination ? 'Vacinação' : 'Consulta'} em{' '}
            {formatDateTime(visit.visitedAt)}
          </p>
          <p className="text-muted-foreground text-[13px]">
            {visit.author.name}
            {visit.author.crmv && ` · ${formatCrmv(visit.author.crmv)}`}
            {!visit.finished && ' · em andamento'}
          </p>
        </div>
        {visit.weightKg !== null && (
          <span className="bg-muted flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
            <Scale className="size-3.5" />
            {visit.weightKg.toLocaleString('pt-BR')} kg
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-4 text-sm">
        {visit.diagnosis && (
          <Block
            icon={<ClipboardList className="size-3.5" />}
            title="Diagnóstico"
          >
            <p className="whitespace-pre-line">{visit.diagnosis}</p>
          </Block>
        )}
        {visit.orientations && (
          <Block
            icon={<ClipboardList className="size-3.5" />}
            title="Orientações"
          >
            <p className="whitespace-pre-line">{visit.orientations}</p>
          </Block>
        )}
        {visit.medications.length > 0 && (
          <Block icon={<Pill className="size-3.5" />} title="Remédios">
            <ul className="flex flex-col gap-1.5">
              {visit.medications.map((m, index) => (
                <li key={index}>
                  <span className="font-semibold">{m.name}</span> · {m.dosage},{' '}
                  {m.frequency}
                  <span className="text-muted-foreground">
                    {' '}
                    · desde {formatDate(m.startDate)}
                    {m.continuousUse
                      ? m.stoppedAt
                        ? `, parou em ${formatDate(m.stoppedAt)}`
                        : ', uso contínuo'
                      : m.endDate
                        ? ` até ${formatDate(m.endDate)}`
                        : ''}
                  </span>
                  {m.notes && (
                    <span className="text-muted-foreground block text-[13px]">
                      {m.notes}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Block>
        )}
        {visit.vaccines.length > 0 && (
          <Block icon={<Syringe className="size-3.5" />} title="Vacinas">
            <ul className="flex flex-col gap-1">
              {visit.vaccines.map((v, index) => (
                <li key={index}>
                  <span className="font-semibold">{v.name}</span>
                  {v.nextDoseAt && (
                    <span className="text-muted-foreground">
                      {' '}
                      · próxima dose em {formatDate(v.nextDoseAt)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Block>
        )}
        {visit.attachments.length > 0 && (
          <Block
            icon={<FileText className="size-3.5" />}
            title="Exames e laudos"
          >
            <ul className="flex flex-col gap-1">
              {visit.attachments.map((a) => (
                <li key={a.id}>
                  <a
                    href={fileUrl(a.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-600 font-semibold hover:underline"
                  >
                    {a.fileName}
                  </a>
                  <span className="text-muted-foreground">
                    {' '}
                    · {a.type}, {formatSize(a.sizeBytes)}
                  </span>
                </li>
              ))}
            </ul>
          </Block>
        )}
      </div>
    </li>
  )
}

// O resumo para o tutor: cada atendimento de todos os vets, o mais novo primeiro
export const PetRecordView = ({ record }: { record: PetRecord }) => (
  <div className="flex flex-col gap-4">
    {record.visits.length === 0 ? (
      <p className="bg-card shadow-card text-muted-foreground rounded-2xl p-5 text-sm">
        Ainda não tem atendimento. Quando um veterinário com acesso atender o
        pet, o resumo aparece aqui.
      </p>
    ) : (
      <ol className="flex flex-col gap-4">
        {record.visits.map((visit) => (
          <VisitCard key={visit.id} visit={visit} />
        ))}
      </ol>
    )}
    {record.otherVaccines.length > 0 && (
      <section className="bg-card shadow-card rounded-2xl p-5">
        <h3 className="mb-2 font-bold">Vacinas antigas</h3>
        <ul className="flex flex-col gap-1 text-sm">
          {record.otherVaccines.map((v, index) => (
            <li key={index}>
              <span className="font-semibold">{v.name}</span>
              <span className="text-muted-foreground">
                {' '}
                · aplicada em {formatDate(v.appliedAt)}
                {v.nextDoseAt &&
                  `, próxima dose em ${formatDate(v.nextDoseAt)}`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
)
