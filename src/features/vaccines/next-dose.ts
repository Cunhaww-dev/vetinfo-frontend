import { todayIso } from '@/lib/format'

const DAY_MS = 24 * 60 * 60 * 1000

// Dias entre hoje e a data (negativo = já passou). Datas puras, sem fuso.
export const daysUntil = (isoDate: string) =>
  Math.round(
    (Date.parse(isoDate.slice(0, 10)) - Date.parse(todayIso())) / DAY_MS,
  )

export const nextDoseText = (isoDate: string) => {
  const days = daysUntil(isoDate)
  if (days < 0)
    return days === -1 ? 'Atrasada há 1 dia' : `Atrasada há ${-days} dias`
  if (days === 0) return 'Vence hoje'
  if (days === 1) return 'Vence amanhã'
  return `Vence em ${days} dias`
}

// Vermelho = atrasada, amarelo = nos próximos 30 dias, cinza = longe
export const nextDoseTone = (isoDate: string) => {
  const days = daysUntil(isoDate)
  if (days < 0) return 'bg-error-light text-error'
  if (days <= 30) return 'bg-warning-light text-warning-dark'
  return 'bg-muted text-muted-foreground'
}

// Dia + N, para os atalhos do form ("+21 dias", "+1 ano")
export const addDaysIso = (isoDate: string, days: number) => {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day + days).toLocaleDateString('sv-SE')
}
