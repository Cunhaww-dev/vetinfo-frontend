import type { Visit, VitalSigns } from '@/types/models'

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
    min: 0.01,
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

// O último valor de cada sinal, cada um do atendimento mais novo que tem ele.
// Um atendimento só com o peso (uma vacinação, por exemplo) não apaga a
// temperatura da consulta de antes.
export type RecentVitalSigns = Record<MeasuredSign, number | null> &
  Pick<VitalSigns, 'bodyConditionScore' | 'bodyConditionScale'>

// visits: do mais novo ao mais antigo, como a API manda
export const recentVitalSigns = (
  visits: Visit[],
): RecentVitalSigns | undefined => {
  const latest = (name: MeasuredSign) =>
    visits.find(({ vitalSigns }) => vitalSigns[name] != null)?.vitalSigns[
      name
    ] ?? null
  const scored = visits.find(
    ({ vitalSigns }) => vitalSigns.bodyConditionScore != null,
  )?.vitalSigns

  const recent: RecentVitalSigns = {
    weightKg: latest('weightKg'),
    temperatureC: latest('temperatureC'),
    heartRate: latest('heartRate'),
    respiratoryRate: latest('respiratoryRate'),
    bodyConditionScore: scored?.bodyConditionScore ?? null,
    bodyConditionScale: scored?.bodyConditionScale ?? null,
  }
  return Object.values(recent).some((value) => value != null)
    ? recent
    : undefined
}
