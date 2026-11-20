// Datas no formato brasileiro (dd/mm/aaaa), como pede o Design System.

// "2020-05-31" vira 31/05/2020. A data pura não passa pelo fuso horário.
export const formatDate = (isoDate: string) => {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

export const formatDateTime = (isoDateTime: string) =>
  new Date(isoDateTime).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const formatAge = (birthDate: string) => {
  const birth = new Date(`${birthDate.slice(0, 10)}T00:00:00`)
  const now = new Date()
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    now.getMonth() -
    birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1

  if (months < 1) return 'Menos de 1 mês'
  if (months < 12) return months === 1 ? '1 mês' : `${months} meses`
  const years = Math.floor(months / 12)
  return years === 1 ? '1 ano' : `${years} anos`
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

export const onlyDigits = (value: string) => value.replace(/\D/g, '')

// Data de hoje no fuso do navegador, no formato da API (2026-11-10)
export const todayIso = () => new Date().toLocaleDateString('sv-SE')

// Para a busca: "joão" encontra "Joao", sem acento e sem diferença de maiúscula
export const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

// Campo vazio vira null: é assim que a API entende "sem valor"
export const emptyToNull = (value: string) => value.trim() || null

// 12.5 vira "12,5". O número clínico aparece com vírgula, como no Brasil.
export const formatNumber = (value: number) => value.toLocaleString('pt-BR')

// "12,5" ou "12.5" vira 12.5. Texto vazio vira null.
export const parseDecimal = (value: string) => {
  const text = value.trim().replace(',', '.')
  return text ? Number(text) : null
}

// Data e hora local no formato do <input type="datetime-local"> (2026-11-10T14:30)
export const toDateTimeInput = (date: Date) =>
  date.toLocaleString('sv-SE').replace(' ', 'T').slice(0, 16)

// Hoje + N dias, no formato da API. Serve de limite nos campos de data futura
export const daysFromTodayIso = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('sv-SE')
}
