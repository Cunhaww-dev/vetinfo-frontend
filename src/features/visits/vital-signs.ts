import type { VitalSigns } from '@/types/models'

// O escore corporal é uma escala (1 a 9 ou 1 a 5), e não uma medida com unidade
export type MeasuredSign = Exclude<
  keyof VitalSigns,
  'bodyConditionScore' | 'bodyConditionScale'
>

interface VitalSignField {
  name: MeasuredSign
  label: string
  unit: string
  min: number
  max: number
  integer: boolean
  // Casas depois da vírgula. O peso usa 3 para os animais pequenos (gramas)
  decimals?: number
}

// As mesmas faixas do backend. Elas só pegam erro de digitação
// (386 no lugar de 38,6), e não dizem se o valor é normal.
export const VITAL_SIGNS: VitalSignField[] = [
  {
    name: 'weightKg',
    label: 'Peso',
    unit: 'kg',
    // 0,001 kg = 1 g: peixes pequenos e filhotes de ave
    min: 0.001,
    max: 2000,
    integer: false,
    decimals: 3,
  },
  {
    name: 'temperatureC',
    label: 'Temperatura',
    unit: '°C',
    min: 25,
    max: 45,
    integer: false,
  },
  {
    name: 'heartRate',
    label: 'Frequência cardíaca',
    unit: 'bpm',
    min: 1,
    max: 400,
    integer: true,
  },
  {
    name: 'respiratoryRate',
    label: 'Frequência respiratória',
    unit: 'mpm',
    min: 1,
    max: 200,
    integer: true,
  },
]
