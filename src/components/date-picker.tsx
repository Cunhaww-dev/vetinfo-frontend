import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { ptBR } from 'react-day-picker/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { formatDate, todayIso } from '@/lib/format'
import { cn } from '@/lib/utils'

// O form guarda a data como texto "2020-05-31", o formato da API.
// O calendário trabalha com Date. Estas 2 funções fazem a ponte,
// sempre no fuso do navegador (sem o "Z" do UTC, que muda o dia).
const toDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}
const toIso = (date: Date) => date.toLocaleDateString('sv-SE')

const monthName = (month: number, format: 'long' | 'short') =>
  new Date(2000, month, 1)
    .toLocaleString('pt-BR', { month: format })
    .replace('.', '')

const MONTHS = Array.from({ length: 12 }, (_, month) => month)
const YEARS_PER_PAGE = 12

// 3 telas no mesmo lugar, como nos calendários do celular:
// dias do mês, grade de meses e grade de anos
type View = 'days' | 'months' | 'years'

interface DatePickerProps {
  id: string
  value: string
  onChange: (value: string) => void
  // Data mais recente aceita. Padrão: hoje (nascimento e atendimento)
  max?: string
  // Primeiro ano da grade de anos
  fromYear?: number
  invalid?: boolean
  // Mostra o botão "Limpar data" (campo opcional)
  clearable?: boolean
  className?: string
}

const gridButton = (selected: boolean, current: boolean) =>
  cn(
    'h-11 rounded-lg text-sm font-semibold capitalize transition-colors outline-none',
    'focus-visible:ring-ring/50 focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-35',
    selected ? 'bg-brand-500 text-white' : 'hover:bg-muted text-foreground',
    current && !selected && 'ring-brand-500/40 ring-1 ring-inset',
  )

const headerButton =
  'hover:bg-muted rounded-lg px-2 py-1 text-sm font-bold capitalize transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export const DatePicker = ({
  id,
  value,
  onChange,
  max = todayIso(),
  fromYear = 1920,
  invalid,
  clearable,
  className,
}: DatePickerProps) => {
  const selected = value ? toDate(value) : undefined
  const maxDate = toDate(max)
  const maxYear = maxDate.getFullYear()
  // Para marcar o mês e o ano de hoje nas grades
  const [today] = useState(() => new Date())

  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>('days')
  // O mês que aparece na tela (não é o valor escolhido)
  const [month, setMonth] = useState(selected ?? maxDate)
  const [yearPageStart, setYearPageStart] = useState(maxYear)
  const year = month.getFullYear()

  // Ao abrir, volta sempre para os dias do mês escolhido
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) return
    setView('days')
    setMonth(selected ?? maxDate)
  }

  const choose = (date: string) => {
    onChange(date)
    setOpen(false)
  }

  // A página de anos que contém o ano da tela, terminando no ano máximo
  const openYears = () => {
    const pagesBack = Math.floor((maxYear - year) / YEARS_PER_PAGE)
    setYearPageStart(maxYear - YEARS_PER_PAGE + 1 - pagesBack * YEARS_PER_PAGE)
    setView('years')
  }

  const isOutOfRange = (targetYear: number, targetMonth: number) =>
    new Date(targetYear, targetMonth, 1) >
      new Date(maxYear, maxDate.getMonth(), 1) || targetYear < fromYear

  const chooseYear = (targetYear: number) => {
    // No ano máximo, um mês depois do limite vira o mês do limite
    const targetMonth = isOutOfRange(targetYear, month.getMonth())
      ? maxDate.getMonth()
      : month.getMonth()
    setMonth(new Date(targetYear, targetMonth, 1))
    setView('months')
  }

  const chooseMonth = (targetMonth: number) => {
    setMonth(new Date(year, targetMonth, 1))
    setView('days')
  }

  // As setas mudam de mês, de ano ou de página de anos, conforme a tela
  const step = (direction: -1 | 1) => {
    if (view === 'days')
      setMonth(new Date(year, month.getMonth() + direction, 1))
    if (view === 'months') setMonth(new Date(year + direction, 0, 1))
    if (view === 'years')
      setYearPageStart(yearPageStart + direction * YEARS_PER_PAGE)
  }

  const canGoBack =
    view === 'years'
      ? yearPageStart > fromYear
      : view === 'months'
        ? year > fromYear
        : !isOutOfRange(year, month.getMonth() - 1) &&
          new Date(year, month.getMonth() - 1, 1) >= new Date(fromYear, 0, 1)
  const canGoForward =
    view === 'years'
      ? yearPageStart + YEARS_PER_PAGE <= maxYear
      : view === 'months'
        ? year < maxYear
        : !isOutOfRange(year, month.getMonth() + 1)

  const years = Array.from(
    { length: YEARS_PER_PAGE },
    (_, index) => yearPageStart + index,
  )

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={invalid}
          className={cn(
            'bg-card h-11 w-full justify-between px-3.5 text-sm font-normal',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          {value ? formatDate(value) : 'dd/mm/aaaa'}
          <CalendarDays className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[18.5rem] p-3" align="start">
        <div className="flex items-center justify-between gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Anterior"
            disabled={!canGoBack}
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </Button>

          <div className="flex items-center">
            {view === 'days' && (
              <button
                type="button"
                className={headerButton}
                aria-label="Escolher o mês"
                onClick={() => setView('months')}
              >
                {monthName(month.getMonth(), 'long')}
              </button>
            )}
            {view === 'years' ? (
              <span className="px-2 text-sm font-bold">
                {years[0]} a {years[years.length - 1]}
              </span>
            ) : (
              <button
                type="button"
                className={headerButton}
                aria-label="Escolher o ano"
                onClick={openYears}
              >
                {year}
              </button>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Próximo"
            disabled={!canGoForward}
            onClick={() => step(1)}
          >
            <ChevronRight />
          </Button>
        </div>

        {view === 'days' && (
          <Calendar
            mode="single"
            locale={ptBR}
            month={month}
            onMonthChange={setMonth}
            hideNavigation
            classNames={{ month_caption: 'hidden' }}
            startMonth={new Date(fromYear, 0)}
            endMonth={maxDate}
            disabled={{ after: maxDate }}
            selected={selected}
            onSelect={(date) => date && choose(toIso(date))}
            className="p-0 [--cell-size:--spacing(9)]"
          />
        )}

        {view === 'months' && (
          <div className="grid grid-cols-3 gap-2">
            {MONTHS.map((item) => (
              <button
                key={item}
                type="button"
                disabled={isOutOfRange(year, item)}
                className={gridButton(
                  month.getMonth() === item,
                  today.getFullYear() === year && today.getMonth() === item,
                )}
                onClick={() => chooseMonth(item)}
              >
                {monthName(item, 'short')}
              </button>
            ))}
          </div>
        )}

        {view === 'years' && (
          <div className="grid grid-cols-3 gap-2">
            {years.map((item) => (
              <button
                key={item}
                type="button"
                disabled={item < fromYear || item > maxYear}
                className={gridButton(
                  year === item,
                  today.getFullYear() === item,
                )}
                onClick={() => chooseYear(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {clearable && value && view === 'days' && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-end"
            onClick={() => choose('')}
          >
            Limpar data
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
