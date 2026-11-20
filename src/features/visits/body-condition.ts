// Escore corporal da WSAVA, de 1 a 9. O 5 é o ideal.
export const BODY_CONDITION_SCORES = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
]

export const bodyConditionLabel = (score: number) => {
  if (score <= 3) return 'Abaixo do peso'
  if (score <= 5) return 'Peso ideal'
  if (score <= 7) return 'Acima do peso'
  return 'Obeso'
}

// A cor segue a faixa: verde no ideal, amarelo perto, vermelho longe
export const bodyConditionTone = (score: number) => {
  if (score === 4 || score === 5) return 'bg-success-light text-success-dark'
  if (score === 3 || score === 6 || score === 7)
    return 'bg-warning-light text-warning-dark'
  return 'bg-error-light text-error'
}
