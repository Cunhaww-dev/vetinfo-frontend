import { Loader2, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { formatCrmv } from '@/features/auth/crmv'
import { MyPetAvatar } from '@/features/my-pets/components/my-pet-avatar'
import { formatDate } from '@/lib/format'
import type { MyPet, ReceivedAccessRequest } from '@/types/models'
import { useApproveRequest, useDeclineRequest } from '../hooks'

interface ReceivedRequestCardProps {
  request: ReceivedAccessRequest
  pets: MyPet[]
}

// O tutor vê quem pediu, escolhe os pets e aprova. Ou recusa.
export const ReceivedRequestCard = ({
  request,
  pets,
}: ReceivedRequestCardProps) => {
  const [chosen, setChosen] = useState<string[]>([])
  const approve = useApproveRequest()
  const decline = useDeclineRequest()
  const { vet } = request
  const place = [
    vet.clinic,
    vet.city && `${vet.city}${vet.state ? `/${vet.state}` : ''}`,
  ]
    .filter(Boolean)
    .join(' · ')

  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )

  const error = approve.error ?? decline.error

  return (
    <article className="bg-card shadow-card rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="bg-brand-50 text-brand-600 flex size-11 shrink-0 items-center justify-center rounded-xl">
          <Stethoscope className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">{vet.name}</h2>
          <p className="text-muted-foreground text-[13px]">
            {vet.crmv ? formatCrmv(vet.crmv) : 'Estudante de veterinária'}
            {place && ` · ${place}`}
          </p>
          <p className="text-muted-foreground text-[13px]">
            Pediu em {formatDate(request.createdAt)}
          </p>
        </div>
      </div>

      {request.message && (
        <p className="bg-muted mt-4 rounded-xl px-3.5 py-2.5 text-sm">
          “{request.message}”
        </p>
      )}

      <p className="mt-4 text-sm font-semibold">
        Quais pets {vet.name} pode ver?
      </p>
      {pets.length === 0 ? (
        <p className="text-muted-foreground mt-1 text-sm">
          Você ainda não tem pets aqui. Cadastre um pet para liberar.
        </p>
      ) : (
        <ul className="mt-2 grid gap-2 sm:grid-cols-2" aria-label="Seus pets">
          {pets.map((pet) => (
            <li key={pet.id}>
              <label className="border-input has-checked:border-brand-500 has-checked:bg-brand-100/50 has-focus-visible:ring-ring/50 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors has-focus-visible:ring-3">
                <input
                  type="checkbox"
                  checked={chosen.includes(pet.id)}
                  onChange={() => toggle(pet.id)}
                  className="accent-brand-500 size-4"
                />
                <MyPetAvatar pet={pet} className="size-8 rounded-lg" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {pet.name}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="text-error mt-3 text-[13px]" role="alert">
          {error.message}
        </p>
      )}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          disabled={decline.isPending || approve.isPending}
          onClick={() =>
            decline.mutate(request.id, {
              onSuccess: () => toast.success('Pedido recusado'),
            })
          }
        >
          Recusar
        </Button>
        <Button
          disabled={
            chosen.length === 0 || approve.isPending || decline.isPending
          }
          onClick={() =>
            approve.mutate(
              { requestId: request.id, patientIds: chosen },
              {
                onSuccess: () =>
                  toast.success(
                    `${vet.name} agora vê ${chosen.length === 1 ? '1 pet' : `${chosen.length} pets`}`,
                  ),
              },
            )
          }
        >
          {approve.isPending && <Loader2 className="animate-spin" />}
          Liberar{' '}
          {chosen.length > 0
            ? `${chosen.length} ${chosen.length === 1 ? 'pet' : 'pets'}`
            : 'os pets'}
        </Button>
      </div>
    </article>
  )
}
