import { Bird, Cat, Dog, PawPrint, type LucideProps } from 'lucide-react'

// O catálogo vem do seed com estes nomes. Espécie nova cai na pata.
const ICONS = { Cão: Dog, Gato: Cat, Ave: Bird }

interface SpeciesIconProps extends LucideProps {
  species: string
}

export const SpeciesIcon = ({ species, ...props }: SpeciesIconProps) => {
  const Icon = ICONS[species as keyof typeof ICONS] ?? PawPrint
  return <Icon aria-hidden="true" {...props} />
}
