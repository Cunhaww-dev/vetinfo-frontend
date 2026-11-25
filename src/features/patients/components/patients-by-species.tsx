import { useState } from 'react'
import { SpeciesIcon } from '@/components/species-icon'
import { cn } from '@/lib/utils'
import { usePatients } from '../hooks'

// 4 grupos, na ordem fixa. A cor segue o grupo, nunca a posição.
// Paleta conferida no validador de daltonismo (todas as combinações).
const GROUPS = [
  { key: 'dogs', label: 'Cães', icon: 'Cão', color: '#00a76f' },
  { key: 'cats', label: 'Gatos', icon: 'Gato', color: '#e08a00' },
  { key: 'large', label: 'Grandes', icon: 'Equino', color: '#2a6fdb' },
  { key: 'exotic', label: 'Exóticos', icon: 'Réptil', color: '#a83e9e' },
] as const

type GroupKey = (typeof GROUPS)[number]['key']

const LARGE = ['Bovino', 'Caprino', 'Equino', 'Ovino', 'Suíno']

// Os nomes vêm do catálogo (seed). Espécie nova cai em "Exóticos".
const groupOf = (species: string): GroupKey => {
  if (species === 'Cão') return 'dogs'
  if (species === 'Gato') return 'cats'
  if (LARGE.includes(species)) return 'large'
  return 'exotic'
}

const SIZE = 180
const STROKE = 34
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
// 2px de fundo entre as fatias
const GAP = 2

// Quantos pacientes de cada grupo. Rosca: são só 4 partes de um todo.
export const PatientsBySpecies = () => {
  const patients = usePatients()
  const [hover, setHover] = useState<GroupKey>()

  const counts = GROUPS.map((group) => ({
    ...group,
    count: patients.filter(({ species }) => groupOf(species.name) === group.key)
      .length,
  }))
  const total = patients.length
  const active = counts.find(({ key }) => key === hover)

  // Cada fatia começa onde a anterior acabou, a partir do topo
  const filled = counts.filter(({ count }) => count > 0)
  const slices = filled.map((group, index) => ({
    ...group,
    length: (group.count / total) * CIRCUMFERENCE,
    offset:
      (filled.slice(0, index).reduce((sum, { count }) => sum + count, 0) /
        total) *
      CIRCUMFERENCE,
  }))
  const single = slices.length === 1

  return (
    <section className="bg-card shadow-card flex flex-col rounded-2xl">
      <div className="px-5 pt-5 md:px-6 md:pt-6">
        <h2 className="text-lg font-bold">Pacientes por espécie</h2>
        <p className="text-muted-foreground text-[13px]">Do cão ao jabuti</p>
      </div>

      <div className="flex flex-1 items-center justify-center py-6">
        <div className="relative" style={{ width: SIZE, height: SIZE }}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            // A fatia com hover engorda e passa da borda: sem isso, o SVG corta
            className="-rotate-90 overflow-visible"
            role="img"
            aria-label={counts
              .map(({ label, count }) => `${label}: ${count}`)
              .join(', ')}
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              className="stroke-muted"
            />
            {slices.map(({ key, color, length, offset }) => (
              <circle
                key={key}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={color}
                strokeWidth={hover === key ? STROKE + 6 : STROKE}
                strokeDasharray={`${single ? length : Math.max(length - GAP, 0)} ${CIRCUMFERENCE}`}
                strokeDashoffset={-offset}
                className={cn(
                  'cursor-pointer transition-[stroke-width,opacity] duration-150',
                  hover && hover !== key && 'opacity-40',
                )}
                onMouseEnter={() => setHover(key)}
                onMouseLeave={() => setHover(undefined)}
              />
            ))}
          </svg>
          {/* O centro mostra o total, ou o grupo com o mouse em cima */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold">
              {active ? active.count : total}
            </span>
            <span className="text-muted-foreground text-[13px]">
              {active
                ? `${active.label}, ${Math.round((active.count / total) * 100)}%`
                : total === 1
                  ? 'paciente'
                  : 'pacientes'}
            </span>
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-dashed px-5 py-4 md:px-6">
        {counts.map(({ key, label, icon, color, count }) => (
          <li
            key={key}
            className={cn(
              'flex items-center gap-2 text-sm transition-opacity',
              hover && hover !== key && 'opacity-40',
            )}
            onMouseEnter={() => setHover(key)}
            onMouseLeave={() => setHover(undefined)}
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
            />
            <SpeciesIcon
              species={icon}
              className="text-muted-foreground size-4"
            />
            <span className="flex-1">{label}</span>
            <span className="font-bold">{count}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
