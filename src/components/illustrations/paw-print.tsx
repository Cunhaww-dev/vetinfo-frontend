import type { SVGProps } from 'react'

// Pata simples: 1 almofada grande e 4 dedos. A cor vem do `fill-*` da classe.
// Aceita x, y, width e height para ser usada dentro de outro SVG.
export const PawPrint = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
    <ellipse cx="24" cy="31" rx="11" ry="9.5" />
    <ellipse cx="10" cy="20" rx="4.5" ry="5.8" transform="rotate(-18 10 20)" />
    <ellipse
      cx="18.5"
      cy="11.5"
      rx="4.6"
      ry="6"
      transform="rotate(-6 18.5 11.5)"
    />
    <ellipse
      cx="29.5"
      cy="11.5"
      rx="4.6"
      ry="6"
      transform="rotate(6 29.5 11.5)"
    />
    <ellipse cx="38" cy="20" rx="4.5" ry="5.8" transform="rotate(18 38 20)" />
  </svg>
)
