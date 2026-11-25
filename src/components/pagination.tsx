import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PAGE_SIZES } from '@/lib/pagination'
import { cn } from '@/lib/utils'

// Os números que aparecem: a primeira, a última e as vizinhas da atual.
// O resto vira "…". Ex.: 1 … 4 5 6 … 12
const pageList = (page: number, pages: number) => {
  const wanted = [1, pages, page - 1, page, page + 1].filter(
    (value) => value >= 1 && value <= pages,
  )
  const sorted = [...new Set(wanted)].sort((a, b) => a - b)
  return sorted.flatMap((value, index) =>
    index > 0 && value - sorted[index - 1] > 1
      ? (['gap', value] as const)
      : [value],
  )
}

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  className?: string
}

export const Pagination = ({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  className,
}: PaginationProps) => {
  if (total === 0) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  // Trocar de página volta para o topo: a lista nova começa lá em cima
  const go = (next: number) => {
    onPageChange(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <nav
      aria-label="Paginação"
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm',
        className,
      )}
    >
      <div className="text-muted-foreground flex items-center gap-2">
        <span>Por página</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
        >
          <SelectTrigger
            className="bg-card h-9 w-[72px]"
            aria-label="Itens por página"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-muted-foreground" aria-live="polite">
        <span className="text-foreground font-semibold">
          {first}–{last}
        </span>{' '}
        de {total}
      </p>

      {pages > 1 && (
        // No celular, os botões ganham uma linha só deles
        <div className="flex w-full items-center justify-center gap-1 sm:w-auto">
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            disabled={page <= 1}
            onClick={() => go(page - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft />
          </Button>
          {pageList(page, pages).map((value, index) =>
            value === 'gap' ? (
              <span
                key={`gap-${index}`}
                className="text-muted-foreground w-6 text-center"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <Button
                key={value}
                variant={value === page ? 'default' : 'ghost'}
                size="icon"
                className="size-9 font-semibold"
                aria-label={`Página ${value}`}
                aria-current={value === page ? 'page' : undefined}
                onClick={() => value !== page && go(value)}
              >
                {value}
              </Button>
            ),
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            disabled={page >= pages}
            onClick={() => go(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </nav>
  )
}
