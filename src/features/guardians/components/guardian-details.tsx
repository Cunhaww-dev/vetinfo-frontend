import { Link } from '@tanstack/react-router'
import {
  Cake,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { formatAge, formatDate, initials } from '@/lib/format'
import { maskCpf, maskPhone, maskZipCode } from '@/lib/masks'
import { useGuardian } from '../hooks'

interface InfoRowProps {
  icon: LucideIcon
  label: string
  children: ReactNode
}

const InfoRow = ({ icon: Icon, label, children }: InfoRowProps) => (
  <div className="flex gap-3">
    <div className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
      <Icon className="size-4" />
    </div>
    <div className="min-w-0">
      <p className="text-muted-foreground text-xs">{label}</p>
      <div className="font-medium break-words">{children}</div>
    </div>
  </div>
)

const notInformed = <span className="text-muted-foreground">Não informado</span>

interface GuardianDetailsProps {
  guardianId: string
}

export const GuardianDetails = ({ guardianId }: GuardianDetailsProps) => {
  const guardian = useGuardian(guardianId)
  const { address } = guardian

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
        <Button variant="outline" asChild>
          <Link to="/guardians/$guardianId/edit" params={{ guardianId }}>
            <Pencil />
            Editar
          </Link>
        </Button>
      </div>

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
            {guardian.cpf ? maskCpf(guardian.cpf) : notInformed}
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
