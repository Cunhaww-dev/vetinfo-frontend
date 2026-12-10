import { QrCode, ShieldOff, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { formatCrmv } from '@/features/auth/crmv'
import { formatDate } from '@/lib/format'
import type { PetAccess } from '@/types/models'
import { useMyPetAccesses, useRevokeMyPetAccess } from '../hooks'

interface PetAccessesProps {
  petId: string
  petName: string
  // O QR code vem da rota: uma feature não importa a outra
  onGiveAccess: () => void
}

// Os vets que veem o pet. O tutor tira o acesso quando quiser.
export const PetAccesses = ({
  petId,
  petName,
  onGiveAccess,
}: PetAccessesProps) => {
  const accesses = useMyPetAccesses(petId)
  const revoke = useRevokeMyPetAccess(petId)
  const [removing, setRemoving] = useState<PetAccess>()
  const active = accesses.filter((access) => access.active)
  const old = accesses.filter((access) => !access.active)

  return (
    <section className="flex flex-col gap-4">
      <div className="bg-brand-50 border-brand-200 flex flex-wrap items-center gap-3 rounded-2xl border p-4">
        <div className="min-w-0 flex-1 basis-60 text-sm">
          <p className="font-bold">Dar acesso a um veterinário</p>
          <p className="text-muted-foreground">
            Mostre o QR code na clínica. O veterinário vê o histórico do{' '}
            {petName}, escreve os atendimentos dele e pode compartilhar com
            colegas. Você vê todos os acessos aqui e tira quando quiser.
          </p>
        </div>
        <Button onClick={onGiveAccess}>
          <QrCode />
          Mostrar QR code
        </Button>
      </div>

      {active.length === 0 ? (
        <p className="bg-card shadow-card text-muted-foreground rounded-2xl p-5 text-sm">
          Nenhum veterinário tem acesso ao {petName} agora.
        </p>
      ) : (
        <ul className="bg-card shadow-card divide-y rounded-2xl">
          {active.map((access) => (
            <li key={access.id} className="flex items-center gap-3 p-4">
              <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Stethoscope className="size-5" />
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-bold">{access.vet.name}</p>
                <p className="text-muted-foreground text-[13px]">
                  {access.vet.crmv && `${formatCrmv(access.vet.crmv)} · `}
                  {access.vet.clinic && `${access.vet.clinic} · `}
                  desde {formatDate(access.grantedAt)}, dado por{' '}
                  {access.grantedBy.name}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-error hover:text-error"
                onClick={() => setRemoving(access)}
              >
                <ShieldOff />
                Tirar acesso
              </Button>
            </li>
          ))}
        </ul>
      )}

      {old.length > 0 && (
        <details className="text-muted-foreground text-sm">
          <summary className="cursor-pointer font-semibold">
            Acessos que você tirou ({old.length})
          </summary>
          <ul className="mt-2 flex flex-col gap-1 pl-4">
            {old.map((access) => (
              <li key={access.id}>
                {access.vet.name}, até{' '}
                {access.revokedAt && formatDate(access.revokedAt)}
              </li>
            ))}
          </ul>
        </details>
      )}

      <ConfirmDeleteDialog
        open={!!removing}
        onOpenChange={(open) => {
          if (open) return
          setRemoving(undefined)
          revoke.reset()
        }}
        title={`Tirar o acesso de ${removing?.vet.name ?? 'o veterinário'}?`}
        description={`O veterinário deixa de ver o ${petName}. Os atendimentos que ele escreveu continuam com ele, porque a lei manda guardar o prontuário. Para dar o acesso de novo, mostre outro QR code.`}
        confirmLabel="Tirar acesso"
        isPending={revoke.isPending}
        error={revoke.error}
        onConfirm={() =>
          removing &&
          revoke.mutate(removing.id, {
            onSuccess: () => {
              toast.success('Acesso tirado')
              setRemoving(undefined)
            },
          })
        }
      />
    </section>
  )
}
