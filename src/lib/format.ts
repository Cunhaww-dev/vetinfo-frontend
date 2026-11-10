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

// 21999990000 vira (21) 99999-0000. Número fora do padrão aparece como veio.
export const formatPhone = (phone: string) => {
  const digits = onlyDigits(phone)
  if (digits.length === 11)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  if (digits.length === 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return phone
}

// 20010000 vira 20010-000
export const formatZipCode = (zipCode: string) =>
  zipCode.length === 8 ? `${zipCode.slice(0, 5)}-${zipCode.slice(5)}` : zipCode

// 52998224725 vira 529.982.247-25
export const formatCpf = (cpf: string) =>
  cpf.length === 11
    ? `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`
    : cpf

// Data de hoje no fuso do navegador, no formato da API (2026-11-10)
export const todayIso = () => new Date().toLocaleDateString('sv-SE')
