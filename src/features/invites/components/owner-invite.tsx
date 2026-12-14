import { HeartHandshake, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCreateOwnerInvite } from '../hooks'
import { InviteDialog } from './invite-dialog'

interface OwnerInviteProps {
  patientId: string
  patientName: string
  hasOwnerAccount: boolean
}

// Na ficha do vet: o convite para o tutor criar a conta e ser o dono do pet.
// Com o tutor dono, só o aviso: quem decide o acesso agora é ele.
export const OwnerInvite = ({
  patientId,
  patientName,
  hasOwnerAccount,
}: OwnerInviteProps) => {
  const [open, setOpen] = useState(false)
  const create = useCreateOwnerInvite()

  if (hasOwnerAccount)
    return (
      <p className="bg-brand-50 text-brand-700 flex items-start gap-2 rounded-xl p-3 text-[13px]">
        <HeartHandshake className="mt-0.5 size-4 shrink-0" />O tutor tem conta
        no VetInfo. Ele vê o resumo dos atendimentos e decide quais veterinários
        têm acesso ao {patientName}.
      </p>
    )

  return (
    <div className="border-t pt-4">
      <p className="text-muted-foreground mb-2 text-[13px]">
        Com a conta de tutor, ele acompanha o {patientName} e leva o histórico
        para outro veterinário, se precisar.
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setOpen(true)
          create.mutate(patientId)
        }}
      >
        <UserPlus />
        Convidar o tutor
      </Button>
      <InviteDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) create.reset()
        }}
        title="Convidar o tutor"
        description={
          create.data?.sentTo
            ? `Mandamos o convite para ${create.data.sentTo}. O tutor entra com esse e-mail, confirma que o ${patientName} é dele e passa a ser o dono. Você também pode mandar o link ou mostrar o QR code. Vale 7 dias e uma vez.`
            : `O tutor entra com o e-mail do cadastro dele, confirma que o ${patientName} é dele e passa a ser o dono. O convite vale 7 dias e uma vez.`
        }
        message={`Oi! Criei o prontuário do ${patientName} no VetInfo. Crie sua conta de tutor para acompanhar:`}
        invite={create.data}
        isPending={create.isPending}
        error={create.error}
        onCreate={() => create.mutate(patientId)}
      />
    </div>
  )
}
