import { Scale, TrendingDown, TrendingUp } from 'lucide-react'
import { useId, useState } from 'react'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { usePatientVisits } from '../hooks'

const WIDTH = 640
const HEIGHT = 180
const PAD = { top: 16, right: 16, bottom: 28, left: 44 }

// Até 4 casas: 0,098 kg de uma calopsita e 432 kg de uma égua no mesmo gráfico
const kg = (value: number) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: 3 })

interface WeightChartProps {
  patientId: string
}

// O peso de cada atendimento, do mais antigo ao mais novo. SVG puro: sem
// biblioteca de gráfico só para uma linha. Com menos de 2 pesos, não aparece.
export const WeightChart = ({ patientId }: WeightChartProps) => {
  const visits = usePatientVisits(patientId)
  const gradientId = useId()
  const [hover, setHover] = useState<number>()

  const points = visits
    .filter(({ vitalSigns }) => vitalSigns.weightKg != null)
    .map(({ visitedAt, vitalSigns }) => ({
      date: visitedAt,
      weight: vitalSigns.weightKg!,
    }))
    .reverse()

  if (points.length < 2) return null

  const weights = points.map(({ weight }) => weight)
  const min = Math.min(...weights)
  const max = Math.max(...weights)
  // Folga de 10% em cima e embaixo. Peso igual em tudo vira uma linha no meio.
  const spread = max - min || max * 0.1 || 1
  const low = Math.max(0, min - spread * 0.1)
  const high = max + spread * 0.1

  const innerWidth = WIDTH - PAD.left - PAD.right
  const innerHeight = HEIGHT - PAD.top - PAD.bottom
  const x = (index: number) =>
    PAD.left + (index / (points.length - 1)) * innerWidth
  const y = (weight: number) =>
    PAD.top + (1 - (weight - low) / (high - low)) * innerHeight

  const line = points
    .map(({ weight }, index) => `${index ? 'L' : 'M'}${x(index)},${y(weight)}`)
    .join(' ')
  const area = `${line} L${x(points.length - 1)},${PAD.top + innerHeight} L${x(0)},${PAD.top + innerHeight} Z`

  const last = points[points.length - 1]
  const previous = points[points.length - 2]
  const delta = last.weight - previous.weight
  const percent = (delta / previous.weight) * 100
  const Trend = delta >= 0 ? TrendingUp : TrendingDown
  const ticks = [high, (high + low) / 2, low]
  const shown = hover === undefined ? undefined : points[hover]

  return (
    <section className="bg-card shadow-card rounded-2xl p-5 md:p-6">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Scale className="text-brand-600 size-4.5" />
            Evolução do peso
          </h2>
          <p className="text-muted-foreground text-xs">
            {points.length} pesagens, de {formatDate(points[0].date)} a{' '}
            {formatDate(last.date)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl leading-none font-extrabold">
            {kg(shown?.weight ?? last.weight)}{' '}
            <span className="text-muted-foreground text-sm font-normal">
              kg
            </span>
          </p>
          {shown ? (
            <p className="text-muted-foreground mt-1 text-xs">
              em {formatDate(shown.date)}
            </p>
          ) : (
            <p
              className={cn(
                'mt-1 inline-flex items-center gap-1 text-xs font-semibold',
                delta === 0 ? 'text-muted-foreground' : 'text-foreground',
              )}
            >
              <Trend className="size-3.5" />
              {delta > 0 ? '+' : ''}
              {kg(delta)} kg ({delta > 0 ? '+' : ''}
              {formatNumber(Math.round(percent * 10) / 10)}%) desde a anterior
            </p>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={`Peso de ${kg(points[0].weight)} kg a ${kg(last.weight)} kg`}
        onMouseLeave={() => setHover(undefined)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0"
              stopColor="var(--color-brand-500)"
              stopOpacity="0.25"
            />
            <stop
              offset="1"
              stopColor="var(--color-brand-500)"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-grey-300"
              strokeDasharray="3 4"
            />
            <text
              x={PAD.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-grey-500 text-[11px]"
            >
              {kg(Math.round(tick * 100) / 100)}
            </text>
          </g>
        ))}

        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          className="stroke-brand-500"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((point, index) => (
          <g key={point.date}>
            {/* Área grande e invisível: mais fácil de acertar com o mouse */}
            <rect
              x={x(index) - innerWidth / points.length / 2}
              y={PAD.top}
              width={innerWidth / points.length}
              height={innerHeight}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
            />
            <circle
              cx={x(index)}
              cy={y(point.weight)}
              r={hover === index ? 6 : 4}
              className={cn(
                'stroke-card transition-[r]',
                index === points.length - 1
                  ? 'fill-amber-500'
                  : 'fill-brand-500',
              )}
              strokeWidth="2"
              pointerEvents="none"
            />
            {(index === 0 || index === points.length - 1) && (
              <text
                x={x(index)}
                y={HEIGHT - 6}
                textAnchor={index === 0 ? 'start' : 'end'}
                className="fill-grey-500 text-[11px]"
              >
                {formatDate(point.date).slice(0, 5)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </section>
  )
}
