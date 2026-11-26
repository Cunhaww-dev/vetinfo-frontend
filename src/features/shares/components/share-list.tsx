import { Link } from '@tanstack/react-router'
import {
  ChevronRight,
  GraduationCap,
  Plus,
  Share2,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import type { Patient } from '@/types/models'
import { useShares } from '../hooks'
import {
  formatCode,
  STATUS_LABELS,
  STATUS_TONES,
  TYPE_LABELS,
  usesText,
} from '../labels'

interface ShareListProps {
  // Para mostrar o nome dos pacientes de cada código
  patients: Patient[]
}

export const ShareList = ({ patients }: ShareListProps) => {
  const shares = useShares()
  const patientNames = (ids: string[]) =>
    ids
      .map((id) => patients.find((patient) => patient.id === id)?.name)
      .filter(Boolean)
      .join(', ')

  if (shares.length === 0)
    return (
      <div className="bg-card shadow-card flex flex-col items-center rounded-2xl px-6 py-12 text-center">
        <div className="bg-brand-100 text-brand-600 mb-4 flex size-14 items-center justify-center rounded-2xl">
          <Share2 className="size-7" />
        </div>
        <h3 className="text-base font-bold">Nenhum código ainda</h3>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          Gere um código para o tutor ver o prontuário do animal, ou para um
          estudante ver um caso. Somente leitura, com prazo.
        </p>
        <Button className="mt-5" asChild>
          <Link to="/shares/new">
            <Plus />
            Novo código
          </Link>
        </Button>
      </div>
    )

  return (
    <ul className="bg-card shadow-card divide-y rounded-2xl">
      {shares.map((share) => {
        const Icon = share.type === 'guardian' ? UserRound : GraduationCap
        return (
          <li key={share.id}>
            <Link
              to="/shares/$shareId"
              params={{ shareId: share.id }}
              className="hover:bg-muted/60 active:bg-muted focus-visible:ring-ring/50 flex items-center gap-4 px-5 py-4 outline-none first:rounded-t-2xl last:rounded-b-2xl focus-visible:ring-3"
            >
              <div className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[15px] font-bold tracking-wide">
                    {formatCode(share.code)}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${STATUS_TONES[share.status]}`}
                  >
                    {STATUS_LABELS[share.status]}
                  </span>
                  <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-semibold">
                    {TYPE_LABELS[share.type]}
                  </span>
                </p>
                <p className="mt-0.5 truncate text-sm">
                  {share.recipientName && (
                    <span className="font-semibold">
                      {share.recipientName}
                      {' · '}
                    </span>
                  )}
                  {patientNames(share.patientIds)}
                </p>
                <p className="text-muted-foreground text-xs">
                  {share.status === 'active'
                    ? `Vale até ${formatDate(share.expiresAt)}`
                    : `Criado em ${formatDate(share.createdAt)}`}
                  {' · '}
                  {usesText(share)}
                </p>
              </div>
              <ChevronRight className="text-muted-foreground size-4 shrink-0" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
