import { onlyDigits } from '@/lib/format'

// Mesma conta do backend (domain/cpf.ts). Aqui ela só avisa antes de enviar.
const checkDigit = (digits: string) => {
  const weight = digits.length + 1
  const sum = [...digits].reduce(
    (total, digit, index) => total + Number(digit) * (weight - index),
    0,
  )
  const rest = sum % 11
  return rest < 2 ? 0 : 11 - rest
}

export const isValidCpf = (value: string) => {
  const digits = onlyDigits(value)
  // "111.111.111-11" passa na conta, mas não é um CPF real
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false
  return (
    checkDigit(digits.slice(0, 9)) === Number(digits[9]) &&
    checkDigit(digits.slice(0, 10)) === Number(digits[10])
  )
}
