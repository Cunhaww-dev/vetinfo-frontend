import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { SpeciesIcon } from '@/components/species-icon'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { firstName, whatsappLink } from '@/lib/whatsapp'
import type { DueVaccine } from '@/types/models'
import { useDueVaccines } from '../hooks'
import { daysUntil, nextDoseText, nextDoseTone } from '../next-dose'

export interface DueContact {
  guardianName: string
  phone: string
}

// O que a home sabe do paciente: a espécie (ícone) e o tutor (WhatsApp)
export interface DuePatient {
  species: string
  contact?: DueContact
}

interface DueVaccinesProps {
  // Vem da rota (pacientes + tutores): uma feature não importa a outra
  patientInfo: (patientId: string) => DuePatient | undefined
  vetName: string
}

type Tab = 'all' | 'overdue' | 'week'

// short: o nome no celular, onde as 3 abas precisam caber sem rolar
const TABS: { value: Tab; label: string; short?: string; tone: string }[] = [
  { value: 'all', label: 'Todas', tone: 'bg-foreground text-background' },
  { value: 'overdue', label: 'Atrasadas', tone: 'bg-error-light text-error' },
  {
    value: 'week',
    label: 'Nesta semana',
    short: 'Semana',
    tone: 'bg-warning-light text-warning-dark',
  },
]

const inTab = (tab: Tab, item: DueVaccine) => {
  if (tab === 'overdue') return item.overdue
  if (tab === 'week') return !item.overdue && daysUntil(item.nextDoseAt) <= 7
  return true
}

// A lista começa curta. "Ver todas" abre o resto.
const PREVIEW = 5

const reminder = (item: DueVaccine, contact: DueContact, vetName: string) => {
  const when = item.overdue
    ? `venceu em ${formatDate(item.nextDoseAt)}`
    : `vence em ${formatDate(item.nextDoseAt)}`
  return `Olá, ${firstName(contact.guardianName)}! Aqui é ${vetName}. A dose da vacina ${item.name} do(a) ${item.patient.name} ${when}. Vamos agendar a aplicação? 🐾`
}

const WhatsAppButton = ({
  item,
  contact,
  vetName,
}: {
  item: DueVaccine
  contact?: DueContact
  vetName: string
}) =>
  // Sem tutor (paciente de ONG), o espaço fica vazio e as linhas continuam alinhadas
  // O verde do WhatsApp num fundo claro: a pessoa reconhece o app de longe.
  contact ? (
    <a
      href={whatsappLink(contact.phone, reminder(item, contact, vetName))}
      target="_blank"
      rel="noreferrer"
      aria-label={`Avisar ${contact.guardianName} no WhatsApp`}
      className="focus-visible:ring-ring/50 inline-flex h-8 w-24 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#25D366]/12 text-[13px] font-semibold text-[#0F7A5C] transition-[background-color,scale] outline-none hover:bg-[#25D366]/22 focus-visible:ring-3 active:scale-95 dark:text-[#25D366]"
    >
      <WhatsAppIcon className="size-4" />
      Avisar
    </a>
  ) : (
    <span className="inline-block w-24 shrink-0" />
  )

// Lembrete da home: as doses atrasadas e as dos próximos 30 dias,
// com o contato do tutor para avisar pelo WhatsApp.
export const DueVaccines = ({ patientInfo, vetName }: DueVaccinesProps) => {
  const due = useDueVaccines()
  const [tab, setTab] = useState<Tab>('all')
  const [expanded, setExpanded] = useState(false)

  const items = due.filter((item) => inTab(tab, item))
  const shown = expanded ? items : items.slice(0, PREVIEW)

  return (
    <section className="bg-card shadow-card flex flex-col rounded-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <div>
          <h2 className="text-lg font-bold">Vacinas para avisar</h2>
          <p className="text-muted-foreground text-[13px]">
            Atrasadas ou vencendo em 30 dias, com o contato do tutor
          </p>
        </div>
        {items.length > PREVIEW && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? 'Mostrar menos' : `Ver todas (${items.length})`}
          </Button>
        )}
      </div>

      {/* A linha de baixo é uma sombra por dentro: a aba ativa fica em cima
          dela sem passar da caixa, e não aparece rolagem vertical */}
      <div
        role="tablist"
        aria-label="Filtrar vacinas"
        className="mt-4 flex [scrollbar-width:none] gap-5 overflow-x-auto overflow-y-hidden px-5 shadow-[inset_0_-1px_0_var(--color-border)] sm:gap-6 md:px-6"
      >
        {TABS.map(({ value, label, short, tone }) => {
          const count = due.filter((item) => inTab(value, item)).length
          const active = tab === value
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(value)
                setExpanded(false)
              }}
              className={cn(
                'focus-visible:ring-ring/50 flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm font-semibold outline-none focus-visible:ring-3',
                active
                  ? 'border-foreground text-foreground'
                  : 'text-muted-foreground hover:text-foreground border-transparent',
              )}
            >
              {short ? (
                <>
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{label}</span>
                </>
              ) : (
                label
              )}
              <span
                className={cn(
                  'rounded-md px-1.5 py-px text-xs font-bold',
                  active || value !== 'all' ? tone : 'bg-muted',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground px-5 py-10 text-center text-sm md:px-6">
          {due.length === 0
            ? 'Nenhuma vacina para avisar. Tudo em dia.'
            : 'Nenhuma vacina neste filtro.'}
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-muted-foreground hidden text-left text-[13px] md:table-header-group">
            <tr>
              <th className="py-3 pl-6 font-semibold">Paciente</th>
              <th className="py-3 pr-6 font-semibold">Vacina</th>
              <th className="py-3 pr-6 font-semibold">Dose em</th>
              <th className="py-3 pr-6 font-semibold">Situação</th>
              <th className="py-3 pr-6">
                <span className="sr-only">Avisar</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed">
            {shown.map((item) => {
              const info = patientInfo(item.patient.id)
              return (
                // No celular, cada linha vira um bloco: paciente e botão em cima, situação embaixo
                <tr
                  key={item.vaccineId}
                  className="hover:bg-muted/40 flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 md:table-row md:px-0 md:py-0"
                >
                  <td className="min-w-0 flex-1 md:py-3 md:pr-6 md:pl-6">
                    <Link
                      to="/patients/$patientId"
                      params={{ patientId: item.patient.id }}
                      search={{ tab: 'vaccines' }}
                      className="focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg outline-none focus-visible:ring-3"
                    >
                      <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-full">
                        <SpeciesIcon
                          species={info?.species ?? ''}
                          className="size-5"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">
                          {item.patient.name}
                          <span className="text-muted-foreground font-normal md:hidden">
                            {' · '}
                            {item.name}
                          </span>
                        </span>
                        <span className="text-muted-foreground block truncate text-xs">
                          {info?.contact?.guardianName ?? 'Sem tutor'}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden md:table-cell md:py-3 md:pr-6">
                    {item.name}
                  </td>
                  <td className="hidden md:table-cell md:py-3 md:pr-6">
                    {formatDate(item.nextDoseAt)}
                  </td>
                  <td className="order-last w-full pl-[52px] md:order-none md:w-auto md:py-3 md:pr-4 md:pl-0">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${nextDoseTone(item.nextDoseAt)}`}
                    >
                      {nextDoseText(item.nextDoseAt)}
                    </span>
                    <span className="text-muted-foreground ml-2 text-xs md:hidden">
                      {formatDate(item.nextDoseAt)}
                    </span>
                  </td>
                  <td className="md:py-3 md:pr-6 md:text-right">
                    <WhatsAppButton
                      item={item}
                      contact={info?.contact}
                      vetName={vetName}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
