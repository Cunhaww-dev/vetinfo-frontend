import { Link } from '@tanstack/react-router'
import { ChevronRight, Syringe } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { useDueVaccines } from '../hooks'
import { nextDoseText, nextDoseTone } from '../next-dose'

// Lembrete da home: as doses atrasadas e as dos próximos 30 dias.
// Sem nada para lembrar, o card não aparece.
export const DueVaccines = () => {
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
              ? `${overdue} ${overdue === 1 ? 'dose atrasada' : 'doses atrasadas'}. Avise o tutor.`
              : 'Doses dos próximos 30 dias.'}
          </p>
        </div>
      </div>
      <ul className="mt-3 divide-y">
        {due.map((item) => (
          <li key={item.vaccineId}>
            <Link
              to="/patients/$patientId"
              params={{ patientId: item.patient.id }}
              search={{ tab: 'vaccines' }}
              className="hover:bg-muted/60 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-3 outline-none last:rounded-b-2xl focus-visible:ring-3 md:px-6"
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
                </p>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${nextDoseTone(item.nextDoseAt)}`}
              >
                {nextDoseText(item.nextDoseAt)}
              </span>
              <ChevronRight className="text-muted-foreground size-4 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
