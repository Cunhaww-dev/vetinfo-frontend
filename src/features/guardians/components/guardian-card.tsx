import { Link } from '@tanstack/react-router'
import { Mail, MapPin, Phone } from 'lucide-react'
import { formatPhone, initials } from '@/lib/format'
import type { Guardian } from '@/types/models'

interface GuardianCardProps {
  guardian: Guardian
}

// O card inteiro é o link para o detalhe do tutor
export const GuardianCard = ({ guardian }: GuardianCardProps) => (
  <Link
    to="/guardians/$guardianId"
    params={{ guardianId: guardian.id }}
    className="bg-card shadow-card hover:shadow-hover focus-visible:ring-ring/50 flex gap-4 rounded-2xl p-5 transition-[box-shadow,translate] outline-none hover:-translate-y-0.5 focus-visible:ring-3"
  >
    <div className="bg-brand-100 text-brand-600 flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold">
      {initials(guardian.name)}
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate font-bold">{guardian.name}</p>
      <ul className="text-muted-foreground mt-1.5 flex flex-col gap-1 text-[13px]">
        {guardian.phone && (
          <li className="flex items-center gap-2">
            <Phone className="size-3.5 shrink-0" />
            {formatPhone(guardian.phone)}
          </li>
        )}
        {guardian.email && (
          <li className="flex items-center gap-2">
            <Mail className="size-3.5 shrink-0" />
            <span className="truncate">{guardian.email}</span>
          </li>
        )}
        {guardian.address && (
          <li className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0" />
            {guardian.address.city}, {guardian.address.state}
          </li>
        )}
        {!guardian.phone && !guardian.email && !guardian.address && (
          <li>Sem contato cadastrado</li>
        )}
      </ul>
    </div>
  </Link>
)
