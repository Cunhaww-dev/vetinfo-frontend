import {
  Bird,
  Cat,
  Dog,
  Fish,
  PawPrint,
  Rabbit,
  Rat,
  Turtle,
  type LucideProps,
} from 'lucide-react'

// O catálogo vem do seed com estes nomes. Espécie sem ícone próprio
// (equino, bovino, ovino, caprino, suíno, furão) cai na pata.
const ICONS = {
  Cão: Dog,
  Gato: Cat,
  Ave: Bird,
  Coelho: Rabbit,
  Roedor: Rat,
  Réptil: Turtle,
  Peixe: Fish,
}

interface SpeciesIconProps extends LucideProps {
  species: string
}

export const SpeciesIcon = ({ species, ...props }: SpeciesIconProps) => {
  const Icon = ICONS[species as keyof typeof ICONS] ?? PawPrint
  return <Icon aria-hidden="true" {...props} />
}
