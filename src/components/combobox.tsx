import { Check, ChevronDown, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { normalizeText } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface ComboboxOption {
  value: string
  label: string
  // Ícone ou detalhe à esquerda do texto (ex.: o ícone da espécie)
  icon?: ReactNode
}

interface ComboboxProps {
  id: string
  value: string
  onChange: (value: string) => void
  options: ComboboxOption[]
  placeholder: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  invalid?: boolean
  className?: string
}

// Um select com busca: abre a lista e já foca o campo de texto.
// A busca ignora acento e maiúscula ("cao" acha "Cão").
// Setas sobem e descem, Enter escolhe, Esc fecha.
export const Combobox = ({
  id,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder = 'Buscar',
  emptyText = 'Nada encontrado.',
  disabled,
  invalid,
  className,
}: ComboboxProps) => {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const selected = options.find((option) => option.value === value)

  const results = useMemo(() => {
    const query = normalizeText(text.trim())
    return query
      ? options.filter((option) => normalizeText(option.label).includes(query))
      : options
  }, [text, options])

  // Ao abrir, limpa a busca e marca o item escolhido
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) return
    setText('')
    setActive(Math.max(0, options.indexOf(selected as ComboboxOption)))
  }

  const choose = (option?: ComboboxOption) => {
    if (!option) return
    onChange(option.value)
    setOpen(false)
  }

  // Mantém o item ativo visível ao andar com as setas
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active=true]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const listId = `${id}-options`

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={invalid}
          disabled={disabled}
          className={cn(
            'border-input bg-card focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex h-11 w-full items-center justify-between gap-2 rounded-lg border pr-3 pl-3.5 text-left text-sm transition-colors outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3',
            !selected && 'text-muted-foreground',
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {selected?.icon}
            <span className="truncate">{selected?.label ?? placeholder}</span>
          </span>
          <ChevronDown className="text-muted-foreground size-4 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-56 p-0"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="text-muted-foreground size-4 shrink-0" />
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
                setActive((current) =>
                  Math.min(current + 1, results.length - 1),
                )
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActive((current) => Math.max(current - 1, 0))
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                choose(results[active])
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-controls={listId}
            className="placeholder:text-muted-foreground h-10 w-0 min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </div>
        {results.length === 0 ? (
          <p className="text-muted-foreground px-3 py-6 text-center text-sm">
            {emptyText}
          </p>
        ) : (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            className="max-h-64 overflow-y-auto p-1"
          >
            {results.map((option, index) => (
              <li
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                data-active={index === active}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(option)}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm',
                  index === active && 'bg-muted',
                )}
              >
                {option.icon}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.value === value && (
                  <Check className="text-brand-500 size-4 shrink-0" />
                )}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
