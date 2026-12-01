import { Link } from '@tanstack/react-router'
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { formatCrmv } from '@/features/auth/crmv'
import { formatDate } from '@/lib/format'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { maskPhone } from '@/lib/masks'
import type { User } from '@/types/models'
import { specialtyLabel } from '../specialties'

interface ProfileAboutProps {
  user: User
  // Os números vêm da rota: uma feature não importa a outra
  stats: { label: string; value: number }[]
  recent: ReactNode
  onEdit: () => void
}

const Row = ({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: ReactNode
}) => (
  <li className="flex items-start gap-3 text-sm">
    <Icon className="text-muted-foreground mt-0.5 size-4.5 shrink-0" />
    <span className="min-w-0 break-words">{children}</span>
  </li>
)

const cardClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

// A aba "Perfil": os números e o "Sobre" na esquerda, os últimos atendimentos na direita
export const ProfileAbout = ({
  user,
  stats,
  recent,
  onEdit,
}: ProfileAboutProps) => {
  const place = [user.city, user.state].filter(Boolean).join(', ')
  const empty =
    !user.bio &&
    !user.clinic &&
    user.specialties.length === 0 &&
    !place &&
    !user.phone

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-5">
        <dl
          className={`${cardClass} animate-rise grid divide-x divide-dashed py-5 text-center`}
          style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}
        >
          {stats.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-muted-foreground text-[13px]">{label}</dt>
              <dd className="text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        {/* flex-1: o "Sobre" cresce até a altura do card da direita */}
        <section
          className={`${cardClass} animate-rise flex-1`}
          style={{ animationDelay: '60ms' }}
        >
          <h2 className="text-base font-bold">Sobre</h2>
          {user.bio && (
            <p className="text-muted-foreground mt-3 text-sm whitespace-pre-line">
              {user.bio}
            </p>
          )}
          <ul className="mt-4 flex flex-col gap-3.5">
            {user.crmv && (
              <Row icon={BadgeCheck}>
                <strong>{formatCrmv(user.crmv)}</strong>
                {user.crmvActivatedAt &&
                  `, validado em ${formatDate(user.crmvActivatedAt)}`}
              </Row>
            )}
            {user.specialties.length > 0 && (
              <Row icon={Stethoscope}>
                <span className="flex flex-wrap gap-1.5">
                  {user.specialties.map((item) => (
                    <span
                      key={item}
                      className="bg-brand-50 text-brand-700 rounded-md px-2 py-0.5 text-xs font-semibold"
                    >
                      {specialtyLabel(item)}
                    </span>
                  ))}
                </span>
              </Row>
            )}
            {user.clinic && (
              <Row icon={Building2}>
                Atende em <strong>{user.clinic}</strong>
              </Row>
            )}
            {place && (
              <Row icon={MapPin}>
                <strong>{place}</strong>
              </Row>
            )}
            <Row icon={Mail}>{user.email}</Row>
            {user.phone && <Row icon={Phone}>{maskPhone(user.phone)}</Row>}
            <Row icon={CalendarDays}>
              No VetInfo desde {formatDate(user.createdAt)}
            </Row>
          </ul>
          {empty && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-5"
              onClick={onEdit}
            >
              Completar o perfil
            </Button>
          )}
        </section>
      </div>

      <section
        className={`${cardClass} animate-rise`}
        style={{ animationDelay: '120ms' }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">Últimos atendimentos</h2>
          <Link
            to="/visits"
            search={{ page: 1, pageSize: DEFAULT_PAGE_SIZE }}
            className="text-brand-600 flex items-center gap-0.5 text-[13px] font-semibold hover:underline"
          >
            Ver todos
            <ChevronRight className="size-4" />
          </Link>
        </div>
        <div className="mt-3">{recent}</div>
      </section>
    </div>
  )
}
