import { useSuspenseQuery } from '@tanstack/react-query'
import { Mail, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import type { AccessRequest } from '@/types/models'
import { sentRequestsQuery, useCancelRequest } from '../hooks'

const STATUS: Record<
  AccessRequest['status'],
  { label: string; className: string }
> = {
  pending: {
    label: 'Esperando o tutor',
    className: 'bg-warning-light text-warning-dark',
  },
  approved: { label: 'Aprovado', className: 'bg-brand-100 text-brand-700' },
  declined: { label: 'Recusado', className: 'bg-error-light text-error' },
  cancelled: {
    label: 'Cancelado',
    className: 'bg-muted text-muted-foreground',
  },
}

// Os pedidos que o vet fez. O aprovado aparece na lista de pacientes.
export const SentRequestList = () => {
  const { data: requests } = useSuspenseQuery(sentRequestsQuery)
  const cancel = useCancelRequest()

  if (requests.length === 0)
    return (
      <div className="bg-card shadow-card rounded-2xl p-6 text-center">
        <p className="font-bold">Nenhum pedido ainda</p>
        <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
          Peça pelo e-mail do tutor. Quando ele aprovar, os pets aparecem na sua
          lista de pacientes.
        </p>
      </div>
    )

  return (
    <ul className="bg-card shadow-card divide-y rounded-2xl">
      {requests.map((request) => {
        const status = STATUS[request.status]
        return (
          <li key={request.id} className="flex items-center gap-3 p-4">
            <span className="bg-brand-50 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-xl">
              <Mail className="size-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{request.guardianEmail}</p>
              <p className="text-muted-foreground text-[13px]">
                Pedido em {formatDate(request.createdAt)}
                {request.decidedAt &&
                  `, resposta em ${formatDate(request.decidedAt)}`}
              </p>
            </div>
            <Badge className={status.className}>{status.label}</Badge>
            {request.status === 'pending' && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Cancelar o pedido para ${request.guardianEmail}`}
                disabled={cancel.isPending}
                onClick={() => cancel.mutate(request.id)}
              >
                <X />
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
