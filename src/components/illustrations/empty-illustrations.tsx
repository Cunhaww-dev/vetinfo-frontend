import { PawPrint } from './paw-print'

// As 3 ilustrações dos estados vazios. Mesmo traço do Lucide (1.8 escalado),
// fundo em círculo verde claro e detalhes em verde.

interface IllustrationProps {
  className?: string
}

const Backdrop = () => (
  <>
    <circle cx="80" cy="64" r="56" className="fill-brand-100" />
    <circle
      cx="80"
      cy="64"
      r="56"
      className="stroke-brand-200"
      strokeWidth="2"
      strokeDasharray="4 6"
    />
  </>
)

// Pacientes: uma ficha com a pata e um "+" de cadastro
export const EmptyPatients = ({ className }: IllustrationProps) => (
  <svg
    viewBox="0 0 160 128"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <Backdrop />
    <rect
      x="46"
      y="30"
      width="68"
      height="72"
      rx="12"
      fill="white"
      className="stroke-brand-200"
      strokeWidth="2"
    />
    <PawPrint x={62} y={40} width={36} height={36} className="fill-brand-500" />
    <rect
      x="58"
      y="82"
      width="44"
      height="6"
      rx="3"
      className="fill-grey-300"
    />
    <circle cx="112" cy="94" r="14" className="fill-brand-500" />
    <path
      d="M112 87v14M105 94h14"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
)

// Tutores: duas pessoas lado a lado com uma pata pequena
export const EmptyGuardians = ({ className }: IllustrationProps) => (
  <svg
    viewBox="0 0 160 128"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <Backdrop />
    <circle
      cx="66"
      cy="48"
      r="13"
      fill="white"
      className="stroke-brand-500"
      strokeWidth="3"
    />
    <path
      d="M42 96c0-15 11-26 24-26s24 11 24 26"
      fill="white"
      className="stroke-brand-500"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle
      cx="98"
      cy="56"
      r="10"
      fill="white"
      className="stroke-brand-600"
      strokeWidth="3"
    />
    <path
      d="M82 96c0-12 7-20 16-20s16 8 16 20"
      fill="white"
      className="stroke-brand-600"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <PawPrint
      x={108}
      y={26}
      width={20}
      height={20}
      className="fill-brand-500"
    />
  </svg>
)

// Atendimentos: a prancheta do SOAP com o batimento
export const EmptyVisits = ({ className }: IllustrationProps) => (
  <svg
    viewBox="0 0 160 128"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <Backdrop />
    <rect
      x="50"
      y="26"
      width="60"
      height="78"
      rx="10"
      fill="white"
      className="stroke-brand-200"
      strokeWidth="2"
    />
    <rect
      x="66"
      y="20"
      width="28"
      height="12"
      rx="5"
      className="fill-brand-500"
    />
    <polyline
      points="58,58 70,58 75,47 82,70 88,52 93,58 102,58"
      className="stroke-brand-500"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="60"
      y="78"
      width="34"
      height="5"
      rx="2.5"
      className="fill-grey-300"
    />
    <rect
      x="60"
      y="88"
      width="24"
      height="5"
      rx="2.5"
      className="fill-grey-300"
    />
  </svg>
)
