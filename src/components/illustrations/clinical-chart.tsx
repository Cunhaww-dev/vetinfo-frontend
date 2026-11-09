import { PawPrint } from './paw-print'

interface ClinicalChartProps {
  className?: string
}

// Ilustração principal: a prancheta do prontuário com o batimento e a pata.
// Feita para ficar sobre o fundo verde do painel de login.
export const ClinicalChart = ({ className }: ClinicalChartProps) => (
  <svg
    viewBox="0 0 320 280"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Círculos de fundo */}
    <circle cx="160" cy="140" r="128" fill="white" fillOpacity="0.06" />
    <circle cx="160" cy="140" r="92" fill="white" fillOpacity="0.06" />

    {/* Estetoscópio atrás da prancheta */}
    <path
      d="M64 70c0 46 18 70 40 70s40-24 40-70"
      stroke="white"
      strokeOpacity="0.55"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M104 140v34c0 34 26 58 58 58"
      stroke="white"
      strokeOpacity="0.55"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <circle cx="64" cy="66" r="7" fill="white" fillOpacity="0.55" />
    <circle cx="144" cy="66" r="7" fill="white" fillOpacity="0.55" />

    {/* Prancheta */}
    <rect x="110" y="44" width="136" height="180" rx="16" fill="white" />
    <rect
      x="148"
      y="32"
      width="60"
      height="26"
      rx="9"
      className="fill-brand-100"
    />
    <rect
      x="164"
      y="40"
      width="28"
      height="6"
      rx="3"
      className="fill-brand-500"
    />

    {/* Batimento */}
    <polyline
      points="128,112 156,112 166,90 180,138 192,100 202,112 228,112"
      className="stroke-brand-500"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Linhas do SOAP */}
    <rect
      x="128"
      y="150"
      width="84"
      height="7"
      rx="3.5"
      className="fill-grey-200"
    />
    <rect
      x="128"
      y="166"
      width="100"
      height="7"
      rx="3.5"
      className="fill-grey-200"
    />
    <rect
      x="128"
      y="182"
      width="64"
      height="7"
      rx="3.5"
      className="fill-grey-200"
    />

    {/* Selo com a pata */}
    <circle cx="242" cy="210" r="34" className="fill-brand-600" />
    <circle cx="242" cy="210" r="34" stroke="white" strokeWidth="4" />
    <PawPrint x={224} y={192} width={36} height={36} className="fill-white" />
  </svg>
)
