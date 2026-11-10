import { CalendarDays } from 'lucide-react'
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

interface DatePickerProps {
  id: string
  value: string
  onChange: (value: string) => void
  // Data mais recente aceita. Padrão: hoje (nascimento e atendimento)
  max?: string
  // Primeiro ano do seletor de ano
  fromYear?: number
  invalid?: boolean
  // Mostra o botão "Limpar" (campo opcional)
  clearable?: boolean
  className?: string
}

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
  const [open, setOpen] = useState(false)
  const selected = value ? toDate(value) : undefined
  const maxDate = toDate(max)

  const choose = (date: string) => {
    onChange(date)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          locale={ptBR}
          // Seletor de mês e ano: para nascimento, voltar 30 anos clicando na seta cansa
          captionLayout="dropdown"
          startMonth={new Date(fromYear, 0)}
          endMonth={maxDate}
          defaultMonth={selected ?? maxDate}
          disabled={{ after: maxDate }}
          selected={selected}
          onSelect={(date) => date && choose(toIso(date))}
          className="[--cell-size:--spacing(9)]"
        />
        {clearable && value && (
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
