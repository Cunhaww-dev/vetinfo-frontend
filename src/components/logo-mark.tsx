import { useId, type SVGProps } from 'react'

// A marca do VetInfo: a pata verde-água com o coração âmbar ao lado.
// Redesenhada a partir do logo oficial, com cores chapadas, e testada com a
// skill logo-design: legível em 16px, em uma cor só e no fundo escuro. mono = tudo em currentColor (para fundo colorido, como o banner).
const HEART =
  'M49 58C40.5 52 36 47.5 36 42C36 37.5 39.3 34.5 43.3 34.5C45.8 34.5 47.8 35.8 49 37.8C50.2 35.8 52.2 34.5 54.7 34.5C58.7 34.5 62 37.5 62 42C62 47.5 57.5 52 49 58Z'

const TOES = [
  { cx: 11, cy: 25.5, rx: 6, ry: 7.4, angle: -28 },
  { cx: 21.5, cy: 12, rx: 6.4, ry: 8.2, angle: -10 },
  { cx: 36, cy: 12, rx: 6.4, ry: 8.2, angle: 10 },
  { cx: 46.5, cy: 25.5, rx: 6, ry: 7.4, angle: 28 },
]

interface LogoMarkProps extends SVGProps<SVGSVGElement> {
  mono?: boolean
}

export const LogoMark = ({ mono, ...props }: LogoMarkProps) => {
  // Id único: a marca aparece mais de uma vez na mesma tela
  const gap = `${useId()}-gap`

  return (
    <svg viewBox="2.9 0.4 61 61" aria-hidden="true" {...props}>
      <defs>
        {/* O vão entre a pata e o coração: a máscara corta a pata em volta
            dele. Assim o vão funciona em qualquer cor de fundo. */}
        <mask id={gap}>
          <rect x="2.9" y="0.4" width="61" height="61" fill="#fff" />
          <path
            d={HEART}
            fill="#000"
            stroke="#000"
            strokeWidth="4.5"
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
        <path d="M28.5 29C36 29 42 34 44 39C45.5 43 43 47 39 49C35.5 51 32 53 27 53.5C21.5 54 16.5 55 13 52.5C9.5 50 10 45 12.5 40C15.5 34 21 29 28.5 29Z" />
      </g>
      <path d={HEART} fill={mono ? 'currentColor' : '#f5a524'} />
    </svg>
  )
}
