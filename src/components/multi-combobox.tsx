import { Check, ChevronDown, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { normalizeText } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface MultiComboboxOption {
  value: string
  label: string
  // Os itens com o mesmo grupo ficam juntos, com o nome do grupo em cima
  group?: string
}

interface MultiComboboxProps {
  id: string
  value: string[]
  onChange: (value: string[]) => void
  options: MultiComboboxOption[]
  placeholder: string
  searchPlaceholder?: string
  max?: number
  invalid?: boolean
}

// O Combobox de escolha múltipla: os escolhidos viram etiquetas no campo.
// A lista fica aberta enquanto a pessoa marca. O "x" da etiqueta tira um item.
export const MultiCombobox = ({
  id,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder = 'Buscar',
  max,
  invalid,
}: MultiComboboxProps) => {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const full = max !== undefined && value.length >= max

  const results = useMemo(() => {
    const query = normalizeText(text.trim())
    return query
      ? options.filter((option) => normalizeText(option.label).includes(query))
      : options
  }, [text, options])
  const groups = [...new Set(results.map((option) => option.group ?? ''))]

  const toggle = (option: MultiComboboxOption) => {
    if (value.includes(option.value))
      return onChange(value.filter((item) => item !== option.value))
    if (!full) onChange([...value, option.value])
  }

  const label = (item: string) =>
    options.find((option) => option.value === item)?.label ?? item

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setText('')
      }}
    >
      <PopoverTrigger asChild>
        <div
          id={id}
          role="combobox"
          tabIndex={0}
          aria-expanded={open}
          aria-invalid={invalid}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setOpen(true)
            }
          }}
          className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg border py-1.5 pr-3 pl-2 text-left text-sm transition-colors outline-none focus-visible:ring-3"
        >
          <span className="flex min-w-0 flex-1 flex-wrap gap-1.5">
            {value.length === 0 && (
              <span className="text-muted-foreground px-1.5 py-1">
                {placeholder}
              </span>
            )}
            {value.map((item) => (
              <span
                key={item}
                className="bg-brand-50 text-brand-700 animate-in fade-in-0 zoom-in-95 inline-flex items-center gap-1 rounded-md py-1 pr-1 pl-2 text-xs font-semibold"
              >
                {label(item)}
                <button
                  type="button"
                  aria-label={`Tirar ${label(item)}`}
                  onClick={(event) => {
                    // Não abre a lista: só tira a etiqueta
                    event.stopPropagation()
                    onChange(value.filter((other) => other !== item))
                  }}
                  className="hover:bg-brand-100 rounded p-0.5 transition-colors"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </span>
          <ChevronDown className="text-muted-foreground size-4 shrink-0" />
        </div>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-64 p-0"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="text-muted-foreground size-4 shrink-0" />
          <input
            autoFocus
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="placeholder:text-muted-foreground h-10 w-0 min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          {max !== undefined && (
            <span
              className={cn(
                'shrink-0 text-xs font-semibold',
                full ? 'text-warning-dark' : 'text-muted-foreground',
              )}
            >
              {value.length}/{max}
            </span>
          )}
        </div>
        {results.length === 0 ? (
          <p className="text-muted-foreground px-3 py-6 text-center text-sm">
            Nada encontrado.
          </p>
        ) : (
          <div
            role="listbox"
            aria-multiselectable="true"
            className="max-h-72 overflow-y-auto p-1"
          >
            {groups.map((group) => (
              <div key={group} role="group" aria-label={group || undefined}>
                {group && (
                  <p className="text-muted-foreground px-2.5 pt-2.5 pb-1 text-[11px] font-bold">
                    {group}
                  </p>
                )}
                {results
                  .filter((option) => (option.group ?? '') === group)
                  .map((option) => {
                    const checked = value.includes(option.value)
                    const blocked = full && !checked
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={checked}
                        disabled={blocked}
                        onClick={() => toggle(option)}
                        className="hover:bg-muted flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-[background-color,scale] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span
                          className={cn(
                            'flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                            checked
                              ? 'border-brand-500 bg-brand-500 text-white'
                              : 'border-grey-400',
                          )}
                        >
                          {checked && (
                            <Check className="size-3" strokeWidth={3} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {option.label}
                        </span>
                      </button>
                    )
                  })}
              </div>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
