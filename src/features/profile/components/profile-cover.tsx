import { BadgeCheck, IdCard, Lock, UserPen } from 'lucide-react'
import { LogoMark } from '@/components/logo-mark'
import { StudentBadge } from '@/components/student-badge'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCrmv } from '@/features/auth/crmv'
import type { User } from '@/types/models'
import { ProfilePhoto } from './profile-photo'
import { UserAvatar } from './user-avatar'

// A capa do perfil, como no Minimals: o banner verde com a foto e o nome,
// e as abas numa faixa branca embaixo. No celular, tudo fica no centro.
// editPhoto: na aba "Editar dados", a foto da capa vira o botão de trocar a foto.
export const ProfileCover = ({
  user,
  editPhoto,
}: {
  user: User
  editPhoto: boolean
}) => (
  <section className="bg-card shadow-card overflow-hidden rounded-2xl">
    {/* Sem overflow-hidden aqui: no computador, a foto desce até a faixa das abas */}
    <div className="from-brand-500 to-brand-700 relative h-52 bg-linear-135 md:h-56">
      {/* A pata do logo, grande e quase apagada, como no banner da home */}
      <div className="absolute inset-0 overflow-hidden">
        <LogoMark
          mono
          className="absolute -right-10 -bottom-16 h-72 w-80 rotate-[-12deg] opacity-10"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 px-6 pb-5 text-center md:flex-row md:items-end md:gap-5 md:pb-0 md:text-left">
        {editPhoto ? (
          <ProfilePhoto
            user={user}
            className="ring-card size-24 text-2xl ring-4 md:size-32 md:translate-y-9 md:text-3xl"
          />
        ) : (
          <UserAvatar
            user={user}
            className="ring-card size-24 text-2xl ring-4 md:size-32 md:translate-y-9 md:text-3xl"
          />
        )}
        <div className="min-w-0 text-white md:pb-6">
          <h1 className="truncate text-xl font-bold md:text-2xl">
            {user.name}
          </h1>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-sm text-white/85 md:justify-start">
            {user.type === 'professional' && user.crmv ? (
              <>
                <BadgeCheck className="size-4" />
                {formatCrmv(user.crmv)}
              </>
            ) : (
              <StudentBadge />
            )}
          </div>
        </div>
      </div>
    </div>
    <TabsList className="h-12 justify-center gap-6 border-0 px-4 md:justify-end md:px-6">
      <TabsTrigger value="profile" className="h-12">
        <IdCard />
        Perfil
      </TabsTrigger>
      <TabsTrigger value="edit" className="h-12">
        <UserPen />
        Editar dados
      </TabsTrigger>
      <TabsTrigger value="security" className="h-12">
        <Lock />
        Segurança
      </TabsTrigger>
    </TabsList>
  </section>
)
