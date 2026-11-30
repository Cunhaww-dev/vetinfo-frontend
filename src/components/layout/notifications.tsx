import { Hint } from '@/components/hint'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Bell, CheckCheck, Syringe, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { notificationsQuery, useMarkRead } from '@/features/notifications/hooks'
import { daysUntil } from '@/features/vaccines/next-dose'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Notification } from '@/types/models'

type Tab = 'all' | 'unread'

// "atrasada há 3 dias", "vence hoje", "vence em 2 dias"
const when = (dueAt: string) => {
  const days = daysUntil(dueAt)
  if (days < 0) return `atrasada há ${-days} ${-days === 1 ? 'dia' : 'dias'}`
  if (days === 0) return 'vence hoje'
  if (days === 1) return 'vence amanhã'
  return `vence em ${days} dias`
}

interface ItemProps {
  item: Notification
  onOpen: () => void
  onRead: () => void
}

// Uma notificação, como no Minimals: o ícone, o texto com os nomes em
// negrito, a data embaixo, o botão de ação e a bolinha de "não lida".
const Item = ({ item, onOpen, onRead }: ItemProps) => (
  <li
    className={cn(
      'animate-rise relative flex gap-3 border-b border-dashed px-5 py-4 transition-colors',
      !item.read && 'bg-brand-50/50',
    )}
  >
    <span
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full',
        item.overdue
          ? 'bg-error-light text-error'
          : 'bg-purple-light text-purple',
      )}
    >
      <Syringe className="size-4.5" />
    </span>
    <div className="min-w-0 flex-1 pr-4">
      <p className="text-sm leading-snug">
        A dose de <strong>{item.vaccine.name}</strong> de{' '}
        <strong>{item.patient.name}</strong>{' '}
        <span className={cn(item.overdue && 'text-error font-semibold')}>
          {when(item.dueAt)}
        </span>
      </p>
      <p className="text-muted-foreground mt-1 text-xs">
        {formatDate(item.dueAt)} · Vacina
      </p>
      <div className="mt-2.5 flex gap-2">
        <Button size="sm" asChild>
          <Link
            to="/patients/$patientId"
            params={{ patientId: item.patient.id }}
            search={{ tab: 'vaccines' }}
            onClick={onOpen}
          >
            Ver vacinas
          </Link>
        </Button>
        {!item.read && (
          <Button size="sm" variant="outline" onClick={onRead}>
            Marcar como lida
          </Button>
        )}
      </div>
    </div>
    {!item.read && (
      <span
        aria-label="Não lida"
        className="bg-brand-500 absolute top-5 right-5 size-2 rounded-full"
      />
    )}
  </li>
)

// O sino do header. Abre uma gaveta da direita, como no Minimals, com as
// abas "Todas" e "Não lidas". Abrir a notificação já marca como lida.
export const Notifications = () => {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('all')
  const { data: items = [] } = useQuery(notificationsQuery)
  const markRead = useMarkRead()
  const unread = items.filter((item) => !item.read)
  const shown = tab === 'unread' ? unread : items

  const tabs: { value: Tab; label: string; count: number; tone: string }[] = [
    {
      value: 'all',
      label: 'Todas',
      count: items.length,
      tone: 'bg-foreground text-background',
    },
    {
      value: 'unread',
      label: 'Não lidas',
      count: unread.length,
      tone: 'bg-brand-100 text-brand-700',
    },
  ]

  return (
    <>
      <Hint label="Notificações" side="bottom">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setOpen(true)}
          className="text-muted-foreground relative rounded-full"
          aria-label={
            unread.length > 0
              ? `Notificações: ${unread.length} não lidas`
              : 'Notificações: nenhuma nova'
          }
        >
          <Bell
            className={cn(
              'size-5 origin-top',
              unread.length > 0 && 'animate-ring',
            )}
          />
          {unread.length > 0 && (
            <span className="bg-error absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] leading-none font-bold text-white">
              {unread.length > 9 ? '9+' : unread.length}
            </span>
          )}
        </Button>
      </Hint>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          // Sem foco automático no 1º botão: o tooltip dele abriria sozinho
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="data-[side=right]:data-open:slide-in-from-right data-[side=right]:data-closed:slide-out-to-right w-full gap-0 duration-300 ease-out data-[side=right]:w-full data-[side=right]:sm:max-w-[420px]"
        >
          <div className="flex items-center gap-2 py-4 pr-3 pl-5">
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-lg font-bold">
                Notificações
              </SheetTitle>
              <SheetDescription className="text-xs">
                Doses atrasadas ou que vencem em até 7 dias
              </SheetDescription>
            </div>
            {unread.length > 0 && (
              <Hint label="Marcar todas como lidas" side="bottom">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Marcar todas como lidas"
                  className="text-brand-600 hover:text-brand-700"
                  onClick={() => markRead.mutate(undefined)}
                >
                  <CheckCheck />
                </Button>
              </Hint>
            )}
            <SheetClose asChild>
              <Button variant="ghost" size="icon" aria-label="Fechar">
                <X />
              </Button>
            </SheetClose>
          </div>

          {/* As abas: um "segmented control", como no Minimals */}
          <div className="px-5 pb-3">
            <div
              role="tablist"
              aria-label="Filtrar notificações"
              className="bg-muted grid grid-cols-2 gap-1 rounded-xl p-1"
            >
              {tabs.map(({ value, label, count, tone }) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                  className={cn(
                    'flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-[background-color,color,box-shadow,scale] active:scale-[0.98]',
                    tab === value
                      ? 'bg-card text-foreground shadow-card'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      'rounded-md px-1.5 text-xs font-bold',
                      count > 0 ? tone : 'bg-grey-300/60',
                    )}
                  >
                    {count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto border-t">
            {shown.length === 0 ? (
              <div className="text-muted-foreground flex flex-col items-center gap-3 px-6 py-16 text-center text-sm">
                <span className="bg-brand-50 text-brand-500 flex size-14 items-center justify-center rounded-full">
                  <CheckCheck className="size-7" />
                </span>
                {tab === 'unread'
                  ? 'Você leu todas as notificações.'
                  : 'Tudo em dia por aqui.'}
              </div>
            ) : (
              <ul>
                {shown.map((item) => (
                  <Item
                    key={item.id}
                    item={item}
                    onOpen={() => {
                      if (!item.read) markRead.mutate([item.id])
                      setOpen(false)
                    }}
                    onRead={() => markRead.mutate([item.id])}
                  />
                ))}
              </ul>
            )}
          </div>

          <div className="border-t p-3">
            <Button variant="ghost" className="w-full" asChild>
              <Link to="/" onClick={() => setOpen(false)}>
                Ver todas as vacinas para avisar
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
