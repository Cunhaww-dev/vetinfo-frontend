import { DatePicker } from '@/components/date-picker'
import { Input } from '@/components/ui/input'

interface DateTimePickerProps {
  id: string
  // "2026-11-10T14:30", o mesmo formato do <input type="datetime-local">
  value: string
  onChange: (value: string) => void
  max?: string
  invalid?: boolean
}

// Data no calendário e hora num campo ao lado. O valor continua um texto só.
export const DateTimePicker = ({
  id,
  value,
  onChange,
  max,
  invalid,
}: DateTimePickerProps) => {
  const [date = '', time = ''] = value.split('T')

  return (
    <div className="flex gap-2">
      <DatePicker
        id={id}
        value={date}
        onChange={(newDate) => onChange(`${newDate}T${time || '00:00'}`)}
        max={max?.slice(0, 10)}
        fromYear={2000}
        invalid={invalid}
        className="flex-1"
      />
      <Input
        type="time"
        aria-label="Hora"
        value={time}
        onChange={(event) => onChange(`${date}T${event.target.value}`)}
        aria-invalid={invalid}
        // Esconde o relógio do navegador: a hora se digita direto
        className="w-28 [&::-webkit-calendar-picker-indicator]:hidden"
      />
    </div>
  )
}
