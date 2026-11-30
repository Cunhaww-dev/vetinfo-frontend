import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronRight, Plus, Search, User } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useGuardians } from '@/features/guardians/hooks'
import { PatientAvatar } from '@/features/patients/components/patient-avatar'
import { usePatients } from '@/features/patients/hooks'
import { formatAge, formatDate, normalizeText } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types/models'
import { quickVisitRecentQuery } from '../hooks'

const MAX_RESULTS = 20

interface Option {
  patient: Patient
  guardianName: string | null
  // Só nos recentes: a data do último atendimento
  lastVisitAt?: string
}

// O atendimento rápido: escolher o paciente e ir direto para o form.
// Uma busca só acha o pet pelo nome dele ou pelo nome do tutor.
// Antes de digitar, aparecem os atendidos há pouco: quase sempre é um deles.
export const QuickVisit = () => {
  const navigate = useNavigate()
  const patients = usePatients()
  const guardians = useGuardians()
  const { data: recent = [] } = useQuery(quickVisitRecentQuery)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const query = normalizeText(text.trim())

  const options = useMemo((): Option[] => {
    const guardianName = (id: string | null) =>
      guardians.find((guardian) => guardian.id === id)?.name ?? null

    if (!query)
      return recent.flatMap(({ patient: { id }, visitedAt }) => {
        const patient = patients.find((item) => item.id === id)
        return patient
          ? [
              {
                patient,
                guardianName: guardianName(patient.guardianId),
                lastVisitAt: visitedAt,
              },
            ]
          : []
      })

    const matches = (value: string | null) =>
      value !== null && normalizeText(value).includes(query)
    // Quem começa com o texto vem antes: "bo" acha Bolota antes de Rambo
    const startsWith = (value: string) => normalizeText(value).startsWith(query)

    return patients
      .map((patient) => ({
        patient,
        guardianName: guardianName(patient.guardianId),
      }))
      .filter(
        ({ patient, guardianName }) =>
          matches(patient.name) ||
          matches(guardianName) ||
          matches(patient.microchip),
      )
      .sort(
        (a, b) =>
          Number(startsWith(b.patient.name)) -
            Number(startsWith(a.patient.name)) ||
          a.patient.name.localeCompare(b.patient.name, 'pt-BR'),
      )
      .slice(0, MAX_RESULTS)
  }, [query, recent, patients, guardians])

  const start = (option?: Option) => {
    if (!option) return
    navigate({
      to: '/patients/$patientId/visits/new',
      params: { patientId: option.patient.id },
    })
  }

  // Mantém o item ativo visível ao andar com as setas
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active=true]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <section className="bg-card shadow-card overflow-hidden rounded-2xl">
      <div className="flex items-center gap-3 border-b px-4 md:px-5">
        <Search className="text-muted-foreground size-5 shrink-0" />
        <input
          autoFocus
          type="search"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((current) => Math.min(current + 1, options.length - 1))
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((current) => Math.max(current - 1, 0))
            }
            if (event.key === 'Enter') {
              event.preventDefault()
              start(options[active])
            }
          }}
          placeholder="Nome do pet ou do tutor"
          aria-label="Buscar paciente pelo nome do pet ou do tutor"
          aria-controls="quick-visit-options"
          className="placeholder:text-muted-foreground h-14 w-0 min-w-0 flex-1 bg-transparent text-base outline-none"
        />
      </div>

      {options.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <p className="text-muted-foreground text-sm">
            {query
              ? `Nenhum paciente encontrado para "${text.trim()}".`
              : 'Busque o paciente pelo nome dele ou do tutor.'}
          </p>
          {query && (
            <Button variant="outline" asChild>
              <Link to="/patients/new">
                <Plus />
                Cadastrar paciente
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-grey-500 px-4 pt-4 pb-1 text-[11px] font-bold md:px-5">
            {query ? 'Pacientes' : 'Últimos atendimentos'}
          </p>
          <ul
            ref={listRef}
            id="quick-visit-options"
            role="listbox"
            aria-label="Pacientes"
            className="p-2"
          >
            {options.map((option, index) => (
              <li key={option.patient.id} role="none">
                <OptionRow
                  option={option}
                  active={index === active}
                  onHover={() => setActive(index)}
                  onSelect={() => start(option)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

interface OptionRowProps {
  option: Option
  active: boolean
  onHover: () => void
  onSelect: () => void
}

const OptionRow = ({
  option: { patient, guardianName, lastVisitAt },
  active,
  onHover,
  onSelect,
}: OptionRowProps) => (
  <button
    type="button"
    role="option"
    aria-selected={active}
    data-active={active}
    onMouseMove={onHover}
    onClick={onSelect}
    className={cn(
      'flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors md:px-3',
      active && 'bg-brand-50',
    )}
  >
    <PatientAvatar
      patient={patient}
      className="size-11 shrink-0 rounded-full"
      iconClassName="size-5"
    />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-bold">{patient.name}</span>
      <span className="text-muted-foreground block truncate text-[13px]">
        {patient.species.name}, {patient.breed.name} ·{' '}
        {formatAge(patient.birthDate)}
      </span>
      <span className="text-muted-foreground flex items-center gap-1 text-[13px]">
        <User className="size-3.5 shrink-0" />
        <span className="truncate">{guardianName ?? 'Sem tutor'}</span>
      </span>
    </span>
    {lastVisitAt && (
      <span className="text-muted-foreground hidden shrink-0 text-xs sm:block">
        Último: {formatDate(lastVisitAt)}
      </span>
    )}
    <ChevronRight className="text-muted-foreground size-4 shrink-0" />
  </button>
)
