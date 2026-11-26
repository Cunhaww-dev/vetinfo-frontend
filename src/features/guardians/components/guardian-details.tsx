import { Hint } from '@/components/hint'
import { Link, useNavigate } from '@tanstack/react-router'
import { Cake, IdCard, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/confirm-dialog'
import { InfoRow, NotInformed } from '@/components/info-row'
import { Button } from '@/components/ui/button'
import { formatAge, formatDate, initials } from '@/lib/format'
import { maskCpf, maskPhone, maskZipCode } from '@/lib/masks'
import { useDeleteGuardian, useGuardian } from '../hooks'

interface GuardianDetailsProps {
  guardianId: string
}

export const GuardianDetails = ({ guardianId }: GuardianDetailsProps) => {
  const guardian = useGuardian(guardianId)
  const { address } = guardian
  const navigate = useNavigate()
  const deleteGuardian = useDeleteGuardian()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card shadow-card flex flex-wrap items-center gap-4 rounded-2xl p-5 md:p-6">
        <div className="bg-brand-100 text-brand-600 flex size-14 shrink-0 items-center justify-center rounded-xl text-lg font-bold">
          {initials(guardian.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">Tutor</p>
          <h1 className="truncate text-[22px] leading-tight font-extrabold tracking-tight">
            {guardian.name}
          </h1>
        </div>
        {/* No celular, os botões ganham uma linha só deles e o título não é cortado */}
        <div className="flex w-full justify-end gap-2 sm:w-auto">
          <Hint label="Apagar tutor">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Apagar o tutor"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
            </Button>
          </Hint>
          <Button variant="outline" asChild>
            <Link to="/guardians/$guardianId/edit" params={{ guardianId }}>
              <Pencil />
              Editar
            </Link>
          </Button>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open)
          if (!open) deleteGuardian.reset()
        }}
        title={`Apagar ${guardian.name}?`}
        description="Só dá para apagar o tutor sem pacientes. Os códigos de compartilhamento feitos para ele param de funcionar. Os dados ficam guardados no banco, mas você não consegue desfazer pela tela."
        isPending={deleteGuardian.isPending}
        error={deleteGuardian.error}
        onConfirm={() =>
          deleteGuardian.mutate(guardianId, {
            onSuccess: () => {
              toast.success('Tutor apagado')
              navigate({ to: '/guardians', replace: true })
            },
          })
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
          <h2 className="text-base font-bold">Dados do tutor</h2>
          <InfoRow icon={Phone} label="Telefone">
            <a href={`tel:${guardian.phone}`} className="hover:underline">
              {maskPhone(guardian.phone)}
            </a>
          </InfoRow>
          <InfoRow icon={Mail} label="E-mail">
            <a href={`mailto:${guardian.email}`} className="hover:underline">
              {guardian.email}
            </a>
          </InfoRow>
          <InfoRow icon={Cake} label="Data de nascimento">
            {formatDate(guardian.birthDate)}
            <span className="text-muted-foreground font-normal">
              {' '}
              ({formatAge(guardian.birthDate)})
            </span>
          </InfoRow>
          <InfoRow icon={IdCard} label="CPF">
            {guardian.cpf ? maskCpf(guardian.cpf) : <NotInformed />}
          </InfoRow>
        </section>

        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
          <h2 className="text-base font-bold">Endereço</h2>
          {address ? (
            <InfoRow
              icon={MapPin}
              label={`CEP ${maskZipCode(address.zipCode)}`}
            >
              <p>
                {address.street}, {address.number}
                {address.complement && ` (${address.complement})`}
              </p>
              <p className="text-muted-foreground font-normal">
                {address.district}, {address.city} - {address.state}
              </p>
            </InfoRow>
          ) : (
            <div className="flex flex-1 flex-col items-start justify-center gap-3">
              <p className="text-muted-foreground">
                Nenhum endereço cadastrado.
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/guardians/$guardianId/edit" params={{ guardianId }}>
                  Adicionar endereço
                </Link>
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
