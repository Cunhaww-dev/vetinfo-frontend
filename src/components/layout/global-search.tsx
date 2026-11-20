import { useQuery } from '@tanstack/react-query'
import { useNavigate, type LinkProps } from '@tanstack/react-router'
import {
  CornerDownLeft,
  Plus,
  Search,
  Share2,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SpeciesIcon } from '@/components/species-icon'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { guardiansQuery } from '@/features/guardians/hooks'
import { patientsQuery } from '@/features/patients/hooks'
import { normalizeText } from '@/lib/format'
import { maskPhone } from '@/lib/masks'
import { cn } from '@/lib/utils'

// Um resultado da busca: um lugar para onde a pessoa vai
interface Result {
  id: string
  group: 'Pacientes' | 'Tutores' | 'Ações'
  title: string
  subtitle?: string
  icon: ReactNode
  link: Pick<LinkProps, 'to' | 'params'>
}

const actionIcon = (Icon: LucideIcon) => (
  <Icon className="text-muted-foreground size-4" />
)

const ACTIONS: Result[] = [
  {
    id: 'new-patient',
    group: 'Ações',
    title: 'Cadastrar paciente',
    icon: actionIcon(Plus),
    link: { to: '/patients/new' },
  },
  {
    id: 'new-guardian',
    group: 'Ações',
    title: 'Cadastrar tutor',
    icon: actionIcon(Plus),
    link: { to: '/guardians/new' },
  },
  {
    id: 'new-share',
    group: 'Ações',
    title: 'Novo código de compartilhamento',
    icon: actionIcon(Share2),
    link: { to: '/shares/new' },
  },
]

const MAX_PER_GROUP = 6

// Outras partes da tela (o menu do celular) abrem a busca por este evento
const OPEN_EVENT = 'vetinfo:open-search'
export const openGlobalSearch = () =>
  window.dispatchEvent(new Event(OPEN_EVENT))

// Abre com Ctrl+K (ou Cmd+K no Mac) em qualquer tela logada.
// Busca paciente pelo nome, tutor, espécie, raça ou microchip, e tutor pelo
// nome, telefone ou e-mail. Os dados já estão no cache: a busca não chama a API.
export const GlobalSearch = () => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener(OPEN_EVENT, onOpen)
    }
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-card text-muted-foreground hover:border-brand-500 focus-visible:ring-ring/50 flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-3 md:w-72"
        aria-label="Buscar paciente ou tutor"
      >
        <Search className="size-4" />
        <span className="hidden md:inline">Buscar paciente ou tutor</span>
        <kbd className="bg-muted ml-auto hidden rounded px-1.5 py-0.5 font-sans text-[11px] font-semibold md:inline">
          Ctrl K
        </kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogTitle className="sr-only">Buscar</DialogTitle>
          {open && <SearchPanel onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}

const SearchPanel = ({ onDone }: { onDone: () => void }) => {
  const navigate = useNavigate()
  const { data: patients = [] } = useQuery(patientsQuery)
  const { data: guardians = [] } = useQuery(guardiansQuery)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => {
    const query = normalizeText(text.trim())
    const guardianName = (id: string | null) =>
      guardians.find((guardian) => guardian.id === id)?.name

    const matches = (...fields: (string | null | undefined)[]) =>
      fields.some((field) => field && normalizeText(field).includes(query))

    const patientResults: Result[] = patients
      .filter((patient) =>
        matches(
          patient.name,
          patient.species.name,
          patient.breed.name,
          patient.microchip,
          guardianName(patient.guardianId),
        ),
      )
      .slice(0, MAX_PER_GROUP)
      .map((patient) => ({
        id: patient.id,
        group: 'Pacientes',
        title: patient.name,
        subtitle: [
          `${patient.species.name}, ${patient.breed.name}`,
          guardianName(patient.guardianId),
        ]
          .filter(Boolean)
          .join(' · '),
        icon: (
          <SpeciesIcon
            species={patient.species.name}
            className="text-brand-600 size-4"
          />
        ),
        link: { to: '/patients/$patientId', params: { patientId: patient.id } },
      }))

    // O telefone também casa só com os números ("2199" acha "(21) 99...")
    const digits = text.replace(/\D/g, '')
    const guardianResults: Result[] = guardians
      .filter(
        (guardian) =>
          matches(guardian.name, guardian.email) ||
          (digits.length >= 3 && guardian.phone.includes(digits)),
      )
      .slice(0, MAX_PER_GROUP)
      .map((guardian) => ({
        id: guardian.id,
        group: 'Tutores',
        title: guardian.name,
        subtitle: maskPhone(guardian.phone),
        icon: <UserRound className="size-4 text-amber-600" />,
        link: {
          to: '/guardians/$guardianId',
          params: { guardianId: guardian.id },
        },
      }))

    const actions = ACTIONS.filter((action) => matches(action.title))

    return [...patientResults, ...guardianResults, ...actions]
  }, [text, patients, guardians])

  const go = (result?: Result) => {
    if (!result) return
    onDone()
    navigate(result.link)
  }

  // Mantém o item ativo visível ao andar com as setas
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active=true]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    // min-w-0: o diálogo é um grid, e sem isso o campo empurra a largura
    <div className="min-w-0">
      <div className="flex items-center gap-3 border-b px-4">
        <Search className="text-muted-foreground size-5 shrink-0" />
        <input
          autoFocus
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((current) => Math.min(current + 1, results.length - 1))
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((current) => Math.max(current - 1, 0))
            }
            if (event.key === 'Enter') {
              event.preventDefault()
              go(results[active])
            }
          }}
          placeholder="Paciente, tutor, raça, microchip ou telefone"
          aria-label="Buscar"
          aria-controls="global-search-results"
          className="placeholder:text-muted-foreground h-14 w-0 min-w-0 flex-1 bg-transparent text-[15px] outline-none"
        />
      </div>

      {results.length === 0 ? (
        <p className="text-muted-foreground px-4 py-10 text-center text-sm">
          Nada encontrado para "{text}".
        </p>
      ) : (
        <ul
          ref={listRef}
          id="global-search-results"
          role="listbox"
          className="max-h-[50vh] overflow-y-auto p-2"
        >
          {results.map((result, index) => (
            <li key={`${result.group}-${result.id}`} role="none">
              {(index === 0 || results[index - 1].group !== result.group) && (
                <p className="text-grey-500 px-2 pt-2 pb-1 text-[11px] font-bold uppercase">
                  {result.group}
                </p>
              )}
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                data-active={index === active}
                onMouseMove={() => setActive(index)}
                onClick={() => go(result)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left',
                  index === active && 'bg-brand-50',
                )}
              >
                <span className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg">
                  {result.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {result.title}
                  </span>
                  {result.subtitle && (
                    <span className="text-muted-foreground block truncate text-xs">
                      {result.subtitle}
                    </span>
                  )}
                </span>
                {index === active && (
                  <CornerDownLeft className="text-muted-foreground size-4" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
