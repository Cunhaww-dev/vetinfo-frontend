// A regra do CRMV também mora no backend (entidade User). Aqui ela só
// avisa antes, para a pessoa não esperar a resposta da API.

// "sp 12.345" vira "SP12345", o formato que a API aceita
export const normalizeCrmv = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '')

export const isValidCrmv = (value: string) =>
  /^[A-Z]{2}\d+$/.test(normalizeCrmv(value))

export const CRMV_FORMAT_MESSAGE =
  'Informe a UF e o número, por exemplo SP 12345.'

// "SP12345" vira "CRMV-SP 12345", como no Design System
export const formatCrmv = (crmv: string) =>
  `CRMV-${crmv.slice(0, 2)} ${crmv.slice(2)}`
