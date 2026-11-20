import { useId, type SVGProps } from 'react'

// A marca do VetInfo: a pata verde-água com o coração âmbar.
// Desenhada à mão a partir do logo oficial, para ficar nítida em qualquer tamanho.
// mono = tudo em currentColor (para fundo colorido, como o banner).
const HEART =
  'M54 52 L42 41.5 C36.5 36.5 37.5 28 44 27 C48 26.4 51 28.6 54 32.4 C57 28.6 60 26.4 64 27 C70.5 28 71.5 36.5 66 41.5 Z'

interface LogoMarkProps extends SVGProps<SVGSVGElement> {
  mono?: boolean
}

export const LogoMark = ({ mono, ...props }: LogoMarkProps) => {
  // Ids únicos: a marca aparece mais de uma vez na mesma tela
  const id = useId()
  const teal = mono ? 'currentColor' : `url(#${id}-teal)`
  const amber = mono ? 'currentColor' : `url(#${id}-amber)`

  return (
    <svg viewBox="0 0 72 62" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={`${id}-teal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5FDCC7" />
          <stop offset="1" stopColor="#1E9E8C" />
        </linearGradient>
        <linearGradient id={`${id}-amber`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFC94D" />
          <stop offset="1" stopColor="#F0931C" />
        </linearGradient>
        {/* O vão entre a pata e o coração: a máscara corta a pata em volta dele */}
        <mask id={`${id}-gap`}>
          <rect width="72" height="62" fill="#fff" />
          <path
            d={HEART}
            fill="#000"
            stroke="#000"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <g fill={teal} mask={`url(#${id}-gap)`}>
        <ellipse
          cx="8.5"
          cy="23"
          rx="6.4"
          ry="8"
          transform="rotate(-30 8.5 23)"
        />
        <ellipse
          cx="21.5"
          cy="9.5"
          rx="6.6"
          ry="8.8"
          transform="rotate(-8 21.5 9.5)"
        />
        <ellipse
          cx="39.5"
          cy="9.5"
          rx="6.6"
          ry="8.8"
          transform="rotate(10 39.5 9.5)"
        />
        <path d="M5 50 C1.5 42 6 35 13 31.5 C19 28.5 23 21.5 30 21 C37 20.5 40 25 38 31 C36.5 36 39 41 45 46 L52 52 C54 54.5 52 58 48.5 57.5 C39 56 29 56 21 59 C13 62 7.5 56 5 50 Z" />
      </g>
      <path
        d={HEART}
        fill="none"
        stroke={amber}
        strokeWidth="5.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
