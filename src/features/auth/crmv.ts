import { STATES } from '@/lib/states'

// A regra do CRMV também mora no backend (entidade User). Aqui ela só
// avisa antes, para a pessoa não esperar a resposta da API.

// "sp 12.345" vira "SP12345", o formato que a API aceita
export const normalizeCrmv = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '')

// A UF precisa existir. O backend ainda não checa isso (está no backlog dele).
export const isValidCrmv = (value: string) => {
  const crmv = normalizeCrmv(value)
  return /^[A-Z]{2}\d+$/.test(crmv) && STATES.includes(crmv.slice(0, 2))
}

export const CRMV_FORMAT_MESSAGE =
  'Informe a UF e o número, por exemplo SP 12345.'

// "SP12345" vira "CRMV-SP 12345", como no Design System
export const formatCrmv = (crmv: string) =>
  `CRMV-${crmv.slice(0, 2)} ${crmv.slice(2)}`
