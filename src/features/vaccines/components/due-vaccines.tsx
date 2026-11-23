import { Link } from '@tanstack/react-router'
import { ChevronRight, MessageCircle, Syringe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { firstName, whatsappLink } from '@/lib/whatsapp'
import type { DueVaccine } from '@/types/models'
import { useDueVaccines } from '../hooks'
import { nextDoseText, nextDoseTone } from '../next-dose'

export interface DueContact {
  guardianName: string
  phone: string
}

interface DueVaccinesProps {
  // O tutor de cada paciente, para o aviso no WhatsApp. Vem da rota
  // (pacientes + tutores): uma feature não importa a outra.
  contactFor: (patientId: string) => DueContact | undefined
  vetName: string
}

const reminder = (item: DueVaccine, contact: DueContact, vetName: string) => {
  const when = item.overdue
    ? `venceu em ${formatDate(item.nextDoseAt)}`
    : `vence em ${formatDate(item.nextDoseAt)}`
  return `Olá, ${firstName(contact.guardianName)}! Aqui é ${vetName}. A dose da vacina ${item.name} do(a) ${item.patient.name} ${when}. Vamos agendar a aplicação? 🐾`
}

// Lembrete da home: as doses atrasadas e as dos próximos 30 dias.
// Sem nada para lembrar, o card não aparece.
export const DueVaccines = ({ contactFor, vetName }: DueVaccinesProps) => {
  const due = useDueVaccines()

  if (due.length === 0) return null

  const overdue = due.filter(({ overdue }) => overdue).length

  return (
    <section className="bg-card shadow-card rounded-2xl">
      <div className="flex items-center gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <div className="bg-purple-light text-purple flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Syringe className="size-5" />
        </div>
        <div>
          <h2 className="text-base font-bold">Próximas vacinas</h2>
          <p className="text-muted-foreground text-[13px]">
            {overdue > 0
              ? `${overdue} ${overdue === 1 ? 'dose atrasada' : 'doses atrasadas'}. Avise o tutor pelo WhatsApp.`
              : 'Doses dos próximos 30 dias.'}
          </p>
        </div>
      </div>
      <ul className="mt-3 divide-y">
        {due.map((item) => {
          const contact = contactFor(item.patient.id)
          return (
            <li
              key={item.vaccineId}
              className="hover:bg-muted/60 flex items-center gap-2 pr-3 last:rounded-b-2xl md:pr-4"
            >
              <Link
                to="/patients/$patientId"
                params={{ patientId: item.patient.id }}
                search={{ tab: 'vaccines' }}
                className="focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-lg py-3 pl-5 outline-none focus-visible:ring-3 md:pl-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {item.patient.name}
                    <span className="text-muted-foreground font-normal">
                      {' · '}
                      {item.name}
                    </span>
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatDate(item.nextDoseAt)}
                    {contact && ` · ${contact.guardianName}`}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${nextDoseTone(item.nextDoseAt)}`}
                >
                  {nextDoseText(item.nextDoseAt)}
                </span>
                <ChevronRight className="text-muted-foreground size-4 shrink-0" />
              </Link>
              {/* Sem tutor (paciente de ONG), o espaço fica vazio e as linhas continuam alinhadas */}
              {contact ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-20 shrink-0"
                  asChild
                >
                  <a
                    href={whatsappLink(
                      contact.phone,
                      reminder(item, contact, vetName),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Avisar ${contact.guardianName} no WhatsApp`}
                  >
                    <MessageCircle />
                    Avisar
                  </a>
                </Button>
              ) : (
                <span className="w-20 shrink-0" />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
