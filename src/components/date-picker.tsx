import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { ptBR } from 'react-day-picker/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { formatDate, todayIso } from '@/lib/format'
import { maskDate } from '@/lib/masks'
import { cn } from '@/lib/utils'

// A data se digita (com máscara) ou se escolhe no calendário.
// O form guarda a data como texto "2020-05-31", o formato da API.
// O calendário trabalha com Date. Estas 2 funções fazem a ponte,
// sempre no fuso do navegador (sem o "Z" do UTC, que muda o dia).
const toDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}
const toIso = (date: Date) => date.toLocaleDateString('sv-SE')

// "31/05/2020" vira "2020-05-31". Data que não existe (31/02) vira null.
const parseTyped = (text: string) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return null
  const [, day, month, year] = match.map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return toIso(date)
}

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
  // O texto do campo. A pessoa pode digitar a data ou escolher no calendário.
  const [text, setText] = useState(value ? formatDate(value) : '')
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

  // O valor mudou por fora (calendário ou reset do form): o texto segue.
  // Valor vazio não apaga o texto: pode ser uma data digitada pela metade.
  // Ajuste durante o render, como o React recomenda, em vez de um efeito.
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    if (value && parseTyped(text) !== value) setText(formatDate(value))
  }

  const choose = (date: string) => {
    onChange(date)
    setText(date ? formatDate(date) : '')
    setOpen(false)
  }

  // Digitada: só vale com a data completa, real e dentro do limite.
  // Pela metade, o valor fica vazio e o form mostra o erro de campo obrigatório.
  const type = (raw: string) => {
    const masked = maskDate(raw)
    setText(masked)
    const iso = parseTyped(masked)
    const inRange =
      iso !== null && iso <= max && Number(iso.slice(0, 4)) >= fromYear
    onChange(inRange ? iso : '')
    if (inRange) setMonth(toDate(iso))
  }

  const typedInvalid = text.length === 10 && !value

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
      <PopoverAnchor asChild>
        <div className={cn('relative', className)}>
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            placeholder="dd/mm/aaaa"
            value={text}
            onChange={(event) => type(event.target.value)}
            aria-invalid={invalid || typedInvalid}
            title={typedInvalid ? 'Data inválida ou fora do limite' : undefined}
            className="border-input bg-card placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 h-11 w-full rounded-lg border pr-11 pl-3.5 text-sm transition-colors outline-none focus-visible:ring-3 aria-invalid:ring-3"
          />
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Abrir o calendário"
              className="text-muted-foreground absolute top-1/2 right-1.5 -translate-y-1/2"
            >
              <CalendarDays />
            </Button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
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
