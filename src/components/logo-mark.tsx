import { useId, type SVGProps } from 'react'

// A marca do VetInfo: a pata verde-água com o coração âmbar ao lado.
// Redesenhada a partir do logo oficial, com cores chapadas, para ficar nítida
// até em 16px. mono = tudo em currentColor (para fundo colorido, como o banner).
const HEART =
  'M50 61C41.5 55 37 50.5 37 45C37 40.5 40.3 37.5 44.3 37.5C46.8 37.5 48.8 38.8 50 40.8C51.2 38.8 53.2 37.5 55.7 37.5C59.7 37.5 63 40.5 63 45C63 50.5 58.5 55 50 61Z'

const TOES = [
  { cx: 11, cy: 25, rx: 5.6, ry: 7, angle: -28 },
  { cx: 21.5, cy: 12, rx: 6, ry: 7.8, angle: -10 },
  { cx: 36, cy: 12, rx: 6, ry: 7.8, angle: 10 },
  { cx: 46.5, cy: 25, rx: 5.6, ry: 7, angle: 28 },
]

interface LogoMarkProps extends SVGProps<SVGSVGElement> {
  mono?: boolean
}

export const LogoMark = ({ mono, ...props }: LogoMarkProps) => {
  // Id único: a marca aparece mais de uma vez na mesma tela
  const gap = `${useId()}-gap`

  return (
    <svg viewBox="0 0 66 62" aria-hidden="true" {...props}>
      <defs>
        {/* O vão entre a pata e o coração: a máscara corta a pata em volta
            dele. Assim o vão funciona em qualquer cor de fundo. */}
        <mask id={gap}>
          <rect width="66" height="62" fill="#fff" />
          <path
            d={HEART}
            fill="#000"
            stroke="#000"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <g fill={mono ? 'currentColor' : '#1a9583'} mask={`url(#${gap})`}>
        {TOES.map(({ cx, cy, rx, ry, angle }) => (
          <ellipse
            key={cx}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            transform={`rotate(${angle} ${cx} ${cy})`}
          />
        ))}
        <path d="M10 45C10 35 20 29 28.5 29S47 35 47 45C47 53 41 56.5 35 54.5C31.5 53.4 25.5 53.4 22 54.5C16 56.5 10 53 10 45Z" />
      </g>
      <path d={HEART} fill={mono ? 'currentColor' : '#f5a524'} />
    </svg>
  )
}
