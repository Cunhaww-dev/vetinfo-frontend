import { Hint } from '@/components/hint'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Bell, CheckCheck, Syringe } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { dueVaccinesQuery } from '@/features/vaccines/hooks'
import {
  daysUntil,
  nextDoseText,
  nextDoseTone,
} from '@/features/vaccines/next-dose'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

// Avisa o que pede ação: dose atrasada ou que vence nos próximos 7 dias.
// O back ainda não tem notificações: o sino usa a mesma lista da home
// (doses dos próximos 30 dias) e filtra aqui.
const SOON_DAYS = 7

export const Notifications = () => {
  const [open, setOpen] = useState(false)
  const { data = [] } = useQuery(dueVaccinesQuery)
  const items = data
    .filter((item) => daysUntil(item.nextDoseAt) <= SOON_DAYS)
    .sort((a, b) => a.nextDoseAt.localeCompare(b.nextDoseAt))
  const count = items.length

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Hint label="Avisos" side="bottom">
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-muted-foreground relative rounded-full"
            aria-label={
              count > 0 ? `Avisos: ${count} para ver` : 'Avisos: nenhum novo'
            }
          >
            <Bell className="size-5" />
            {count > 0 && (
              <span className="bg-error absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] leading-none font-bold text-white">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Button>
        </PopoverTrigger>
      </Hint>
      <PopoverContent align="end" className="w-[22rem] max-w-[92vw] p-0">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-bold">Avisos</p>
          <p className="text-muted-foreground text-xs">
            Vacinas atrasadas ou que vencem em até {SOON_DAYS} dias
          </p>
        </div>
        {count === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center gap-2 px-4 py-8 text-center text-sm">
            <CheckCheck className="text-brand-500 size-6" />
            Tudo em dia por aqui.
          </div>
        ) : (
          <ul className="max-h-80 overflow-y-auto py-1">
            {items.map((item) => (
              <li key={item.vaccineId}>
                <Link
                  to="/patients/$patientId"
                  params={{ patientId: item.patient.id }}
                  search={{ tab: 'vaccines' }}
                  onClick={() => setOpen(false)}
                  className="hover:bg-muted active:bg-brand-50 flex items-start gap-3 px-4 py-2.5 transition-colors"
                >
                  <span className="bg-purple-light text-purple mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
                    <Syringe className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {item.patient.name}, {item.name}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {formatDate(item.nextDoseAt)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
                      nextDoseTone(item.nextDoseAt),
                    )}
                  >
                    {nextDoseText(item.nextDoseAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
