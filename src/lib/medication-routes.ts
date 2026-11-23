import type { Medication } from '@/types/models'

export type MedicationRoute = Medication['route']

// A mesma lista fechada do backend, na ordem em que o vet mais usa
export const ROUTE_LABELS: Record<MedicationRoute, string> = {
  oral: 'Oral',
  topical: 'Tópica',
  subcutaneous: 'Subcutânea',
  intramuscular: 'Intramuscular',
  intravenous: 'Intravenosa',
  ophthalmic: 'Oftálmica',
  otic: 'Otológica',
  rectal: 'Retal',
  inhalation: 'Inalatória',
  intranasal: 'Intranasal',
  transdermal: 'Transdérmica',
  intraocular: 'Intraocular',
  intraarticular: 'Intra-articular',
  other: 'Outra',
}

export const ROUTES = Object.keys(ROUTE_LABELS) as MedicationRoute[]
