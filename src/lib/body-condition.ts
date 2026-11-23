import type { components } from '@/types/api'

// A escala do escore corporal vem da espécie (back):
// - '1-9': cão, gato (WSAVA) e equino (Henneke). Só inteiros.
// - '1-5': produção, aves e exóticos. Passo de 0,5.
// Fica em lib porque o atendimento e a página pública usam.
export type BodyConditionScale =
  components['schemas']['Species']['bodyConditionScale']

// As notas que viram botões no form: 9 botões nas 2 escalas
export const SCALE_SCORES: Record<BodyConditionScale, number[]> = {
  '1-9': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  '1-5': [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5],
}

export const scaleMax = (scale: BodyConditionScale) => (scale === '1-9' ? 9 : 5)

type Band = 'under' | 'ideal' | 'over' | 'obese'

// As faixas de cada escala: abaixo, ideal, acima e obeso
const band = (score: number, scale: BodyConditionScale): Band => {
  if (scale === '1-9') {
    if (score <= 3) return 'under'
    if (score <= 5) return 'ideal'
    if (score <= 7) return 'over'
    return 'obese'
  }
  if (score <= 2) return 'under'
  if (score <= 3.5) return 'ideal'
  if (score <= 4) return 'over'
  return 'obese'
}

const LABELS: Record<Band, string> = {
  under: 'Abaixo do peso',
  ideal: 'Peso ideal',
  over: 'Acima do peso',
  obese: 'Obeso',
}

const TONES: Record<Band, string> = {
  under: 'bg-warning-light text-warning-dark',
  ideal: 'bg-success-light text-success-dark',
  over: 'bg-warning-light text-warning-dark',
  obese: 'bg-error-light text-error',
}

export const bodyConditionLabel = (score: number, scale: BodyConditionScale) =>
  LABELS[band(score, scale)]

export const bodyConditionTone = (score: number, scale: BodyConditionScale) =>
  TONES[band(score, scale)]

// 3.5 vira "3,5"
export const formatScore = (score: number) => score.toLocaleString('pt-BR')

// A dica embaixo dos botões
export const scaleHint = (scale: BodyConditionScale) =>
  scale === '1-9'
    ? 'Escala de 1 a 9 (WSAVA). O ideal é 4 ou 5.'
    : 'Escala de 1 a 5. O ideal fica entre 2,5 e 3,5.'
