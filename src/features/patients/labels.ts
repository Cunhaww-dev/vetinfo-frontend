import type { Patient } from '@/types/models'

export const SEX_LABELS: Record<Patient['sex'], string> = {
  male: 'Macho',
  female: 'Fêmea',
}

// "Castrada" para fêmea, "Castrado" para macho
export const neuteredLabel = ({ sex, neutered }: Patient) => {
  const ending = sex === 'female' ? 'a' : 'o'
  return neutered ? `Castrad${ending}` : `Não castrad${ending}`
}
