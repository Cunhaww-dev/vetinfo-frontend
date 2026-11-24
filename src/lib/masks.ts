import type { ChangeEvent } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

// Máscaras que funcionam com o valor pela metade: servem enquanto a pessoa
// digita e também para mostrar o valor que vem da API (só números).

const digits = (value: string, max: number) =>
  value.replace(/\D/g, '').slice(0, max)

// "5299822" vira "529.982.2", e o valor completo vira "529.982.247-25"
export const maskCpf = (value: string) =>
  digits(value, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')

// "20010000" vira "20010-000"
export const maskZipCode = (value: string) =>
  digits(value, 8).replace(/(\d{5})(\d)/, '$1-$2')

// Fixo com 10 dígitos e celular com 11: "(21) 3333-4444" ou "(21) 99999-0000"
export const maskPhone = (value: string) => {
  const phone = digits(value, 11)
  const split = phone.length === 11 ? /(\d{5})(\d)/ : /(\d{4})(\d)/
  return phone.replace(/(\d{2})(\d)/, '($1) $2').replace(split, '$1-$2')
}

// O microchip ISO 11784, o padrão no Brasil hoje, tem 15 números.
// Os chips antigos (AVID, FDX-A) têm 9 ou 10. Nenhum tem separador.
export const MICROCHIP_LENGTHS = [9, 10, 15]

export const maskMicrochip = (value: string) => digits(value, 15)

// "sp12345" vira "SP 12345": 2 letras da UF, um espaço e até 6 números.
// A inscrição secundária tem um "S" no fim: "rj1234s" vira "RJ 1234S".
// Se a pessoa colar "CRMV-SP 12345", o "CRMV" sai.
// O espaço é só visual. O normalizeCrmv tira ele antes de enviar.
export const maskCrmv = (value: string) => {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^CRMV/, '')
  const uf = clean.match(/^[A-Z]{0,2}/)?.[0] ?? ''
  // Os números só entram depois das 2 letras
  if (uf.length < 2) return uf
  const rest = clean.slice(2)
  const number = rest.match(/^\d{0,6}/)?.[0] ?? ''
  if (!number) return uf
  // O "S" só entra logo depois dos números
  const secondary = rest.slice(number.length).startsWith('S') ? 'S' : ''
  return `${uf} ${number}${secondary}`
}

// "31052020" vira "31/05/2020", e pela metade "3105" vira "31/05"
export const maskDate = (value: string) => {
  const d = digits(value, 8)
  if (d.length <= 2) return d
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
}

// Número com vírgula: "12,5". O ponto vira vírgula.
// O padrão é 2 casas. O peso usa 3, para chegar ao grama: "0,035" kg = 35 g.
export const maskDecimal = (value: string, decimals = 2) => {
  const [whole, ...rest] = value
    .replace('.', ',')
    .replace(/[^\d,]/g, '')
    .split(',')
  if (rest.length === 0) return whole.slice(0, 4)
  return `${whole.slice(0, 4)},${rest.join('').slice(0, decimals)}`
}

// Número inteiro de até 3 dígitos (frequência cardíaca e respiratória)
export const maskInteger = (value: string) => digits(value, 3)

// Aplica a máscara no campo antes do React Hook Form ler o valor.
// Uso: <Input {...withMask(register('cpf'), maskCpf)} />
export const withMask = (
  field: UseFormRegisterReturn,
  mask: (value: string) => string,
) => ({
  ...field,
  onChange: (event: ChangeEvent<HTMLInputElement>) => {
    event.target.value = mask(event.target.value)
    return field.onChange(event)
  },
})
