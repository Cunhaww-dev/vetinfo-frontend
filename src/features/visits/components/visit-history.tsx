import { useIsMine } from '@/features/auth/hooks'
import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Plus,
  Search,
  Stethoscope,
  Syringe,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/empty-state'
import { EmptyVisits } from '@/components/illustrations/empty-illustrations'
import { OpenVisitBadge } from '@/components/open-visit-badge'
import { StudentVisitBadge } from '@/components/student-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatScore, scaleMax } from '@/lib/body-condition'
import { formatNumber, normalizeText } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Visit } from '@/types/models'
import { usePatientVisits } from '../hooks'
import { VITAL_SIGNS } from '../vital-signs'

// O resumo mostra a conclusão. Sem ela, o que o tutor contou.
const summary = ({ soap }: Visit) =>
  soap.assessment ?? soap.subjective ?? soap.plan ?? soap.objective

type TypeFilter = 'all' | 'consultation' | 'vaccination' | 'open'
type Period = 'all' | '30' | '180' | '365'

const PERIODS: { value: Period; label: string }[] = [
  { value: 'all', label: 'Todo o histórico' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '180', label: 'Últimos 6 meses' },
  { value: '365', label: 'Último ano' },
]

// A linha do tempo mostra 10 de cada vez. "Mostrar mais" abre os próximos.
const PAGE = 10
const DAY_MS = 24 * 60 * 60 * 1000

const matchesType = (visit: Visit, type: TypeFilter) => {
  if (type === 'open') return !visit.finishedAt
  if (type === 'all') return true
  return visit.type === type
}

// "novembro de 2026": o título de cada mês na linha do tempo
const monthLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

interface VisitHistoryProps {
  patientId: string
}

// O histórico do paciente como uma linha do tempo: os atendimentos por mês,
// do mais novo ao mais antigo, com filtros por tipo, período e texto.
export const VisitHistory = ({ patientId }: VisitHistoryProps) => {
  const visits = usePatientVisits(patientId)
  const [type, setType] = useState<TypeFilter>('all')
  const [period, setPeriod] = useState<Period>('all')
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(PAGE)
  // A hora de abrir a aba: o filtro de período conta a partir dela
  const [now] = useState(() => Date.now())

  const filtered = useMemo(() => {
    const since = period === 'all' ? 0 : now - Number(period) * DAY_MS
    const query = normalizeText(text.trim())
    return visits.filter(
      (visit) =>
        matchesType(visit, type) &&
        new Date(visit.visitedAt).getTime() >= since &&
        (!query ||
          Object.values(visit.soap).some(
            (field) => field && normalizeText(field).includes(query),
          )),
    )
  }, [visits, type, period, text, now])

  // O peso do atendimento anterior (no tempo), para mostrar se subiu ou desceu
  const previousWeight = useMemo(() => {
    const map = new Map<string, number>()
    let last: number | null = null
    for (const visit of [...visits].reverse()) {
      if (last != null) map.set(visit.id, last)
      if (visit.vitalSigns.weightKg != null) last = visit.vitalSigns.weightKg
    }
    return map
  }, [visits])

  const shown = filtered.slice(0, limit)
  const months = [...new Set(shown.map((visit) => monthLabel(visit.visitedAt)))]
  const counts: Record<TypeFilter, number> = {
    all: visits.length,
    consultation: visits.filter((visit) => visit.type === 'consultation')
      .length,
    vaccination: visits.filter((visit) => visit.type === 'vaccination').length,
    open: visits.filter((visit) => !visit.finishedAt).length,
  }
  const filtering = type !== 'all' || period !== 'all' || text !== ''

  const reset = () => {
    setType('all')
    setPeriod('all')
    setText('')
    setLimit(PAGE)
  }

  const newVisitButton = (
    <Button asChild>
      <Link to="/patients/$patientId/visits/new" params={{ patientId }}>
        <Plus />
        Novo atendimento
      </Link>
    </Button>
  )

  if (visits.length === 0)
    return (
      <div className="bg-card shadow-card animate-rise rounded-2xl">
        <EmptyState
          illustration={<EmptyVisits />}
          title="Nenhum atendimento registrado"
          description="Registre a primeira consulta ou vacinação."
          action={newVisitButton}
        />
      </div>
    )

  const chips: { value: TypeFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'consultation', label: 'Consultas' },
    { value: 'vaccination', label: 'Vacinações' },
    { value: 'open', label: 'Em aberto' },
  ]

  return (
    <section className="flex flex-col gap-5">
      {/* Os filtros: tipo em etiquetas, período e busca no texto do SOAP */}
      <div className="bg-card shadow-card animate-rise flex flex-col gap-4 rounded-2xl p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Tipo de atendimento"
            className="flex [scrollbar-width:none] gap-2 overflow-x-auto"
          >
            {chips.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => {
                  setType(value)
                  setLimit(PAGE)
                }}
                className={cn(
                  'flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-[background-color,border-color,color,scale] active:scale-95',
                  type === value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'text-muted-foreground hover:text-foreground bg-muted border-transparent',
                )}
              >
                {label}
                <span className="text-xs opacity-70">{counts[value]}</span>
              </button>
            ))}
          </div>
          {/* No celular, o botão flutuante da ficha já faz isso */}
          <div className="hidden md:block">{newVisitButton}</div>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
            <Input
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setLimit(PAGE)
              }}
              placeholder="Buscar no texto dos atendimentos"
              aria-label="Buscar no texto dos atendimentos"
              className="pl-10"
            />
          </div>
          <Select
            value={period}
            onValueChange={(value) => {
              setPeriod(value as Period)
              setLimit(PAGE)
            }}
          >
            <SelectTrigger aria-label="Período" className="h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card shadow-card animate-rise flex flex-col items-center gap-3 rounded-2xl px-5 py-12 text-center">
          <p className="text-muted-foreground text-sm">
            Nenhum atendimento com esses filtros.
          </p>
          <Button variant="outline" size="sm" onClick={reset}>
            <X />
            Limpar filtros
          </Button>
        </div>
      ) : (
        <div className="bg-card shadow-card rounded-2xl p-4 md:p-6">
          <p className="text-muted-foreground mb-4 text-[13px]">
            {filtering
              ? `${filtered.length} de ${visits.length} atendimentos`
              : `${visits.length} ${visits.length === 1 ? 'atendimento' : 'atendimentos'}`}
          </p>
          {months.map((month) => (
            <div key={month} className="mb-2 last:mb-0">
              <h3 className="text-muted-foreground py-1.5 text-xs font-bold first-letter:uppercase">
                {month}
              </h3>
              <ol>
                {shown
                  .filter((visit) => monthLabel(visit.visitedAt) === month)
                  .map((visit, index) => (
                    <TimelineItem
                      key={visit.id}
                      visit={visit}
                      previousWeight={previousWeight.get(visit.id)}
                      delay={Math.min(index, 6) * 50}
                    />
                  ))}
              </ol>
            </div>
          ))}
          {filtered.length > limit && (
            <div className="mt-4 flex justify-center">
              <Button
                variant="outline"
                onClick={() => setLimit((current) => current + PAGE)}
              >
                Mostrar mais ({filtered.length - limit})
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

interface TimelineItemProps {
  visit: Visit
  previousWeight?: number
  delay: number
}

// Um atendimento na linha do tempo: o dia na esquerda, a bolinha na linha
// (verde = consulta, azul = vacinação) e o card com o resumo na direita.
const TimelineItem = ({ visit, previousWeight, delay }: TimelineItemProps) => {
  const date = new Date(visit.visitedAt)
  const text = summary(visit)
  const isVaccination = visit.type === 'vaccination'
  const vitals = VITAL_SIGNS.filter(
    ({ name }) => name !== 'weightKg' && visit.vitalSigns[name] != null,
  )
  const weight = visit.vitalSigns.weightKg
  const score = visit.vitalSigns.bodyConditionScore
  const diff =
    weight != null && previousWeight != null ? weight - previousWeight : null
  const Icon = isVaccination ? Syringe : Stethoscope
  const isMine = useIsMine()

  return (
    <li
      className="animate-rise group/item relative flex gap-3 pb-4 last:pb-0 md:gap-4"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* O dia e a hora */}
      <div className="w-10 shrink-0 pt-3 text-right md:w-12">
        <p className="text-lg leading-none font-extrabold">
          {date.toLocaleDateString('pt-BR', { day: '2-digit' })}
        </p>
        <p className="text-muted-foreground mt-1 text-[11px] font-semibold">
          {date.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      {/* A linha e a bolinha com o ícone do tipo */}
      <div className="relative flex shrink-0 flex-col items-center">
        <span
          className={cn(
            'ring-card z-[1] mt-2.5 flex size-8 items-center justify-center rounded-full ring-4',
            visit.authorType === 'student'
              ? 'bg-warning-light text-warning-dark'
              : isVaccination
                ? 'bg-info-light text-info'
                : 'bg-brand-100 text-brand-600',
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="bg-border absolute top-2.5 -bottom-4 w-0.5 group-last/item:hidden" />
      </div>

      <Link
        to="/visits/$visitId"
        params={{ visitId: visit.id }}
        className={cn(
          'active:bg-muted focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-xl border p-3.5 transition-[background-color,border-color,scale] outline-none focus-visible:ring-3 active:scale-[0.99] md:p-4',
          visit.authorType === 'student'
            ? 'border-warning/70 bg-warning-light/40 hover:bg-warning-light/70 border-dashed'
            : 'hover:border-brand-200 hover:bg-brand-50/30',
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            {isVaccination ? 'Vacinação' : 'Consulta'}
            {!visit.finishedAt && <OpenVisitBadge />}
            {visit.authorType === 'student' && <StudentVisitBadge />}
          </p>
          {/* Vários vets atendem o mesmo pet: o nome mostra quem fez */}
          {visit.author && !isMine(visit.userId) && (
            <p className="text-muted-foreground mt-0.5 text-xs font-semibold">
              {visit.author.name}
            </p>
          )}
          {text && (
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
              {text}
            </p>
          )}
          {(weight != null || vitals.length > 0 || score != null) && (
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {weight != null && (
                <li className="bg-muted inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
                  {formatNumber(weight)} kg
                  {diff != null && Math.abs(diff) >= 0.01 && (
                    <span
                      className={cn(
                        'inline-flex items-center',
                        diff > 0 ? 'text-warning-dark' : 'text-info',
                      )}
                      title="Diferença para o peso anterior"
                    >
                      {diff > 0 ? (
                        <ArrowUp className="size-3" />
                      ) : (
                        <ArrowDown className="size-3" />
                      )}
                      {formatNumber(Math.round(Math.abs(diff) * 100) / 100)}
                    </span>
                  )}
                </li>
              )}
              {vitals.map(({ name, unit }) => (
                <li
                  key={name}
                  className="bg-muted rounded-md px-2 py-0.5 text-xs font-semibold"
                >
                  {formatNumber(visit.vitalSigns[name]!)} {unit}
                </li>
              ))}
              {score != null && (
                <li className="bg-muted rounded-md px-2 py-0.5 text-xs font-semibold">
                  ECC {formatScore(score)}/
                  {scaleMax(visit.vitalSigns.bodyConditionScale ?? '1-9')}
                </li>
              )}
            </ul>
          )}
        </div>
        <ChevronRight className="text-muted-foreground size-4 shrink-0" />
      </Link>
    </li>
  )
}
