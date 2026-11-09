import { PawPrint } from '@/components/illustrations/paw-print'
import { useCurrentUser } from '@/features/auth/hooks'

const greeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

// O único gradiente que o Design System permite: o banner de boas-vindas
export const WelcomeBanner = () => {
  const user = useCurrentUser()
  const firstName = user.name.split(' ')[0]
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <section className="from-brand-500 to-brand-600 shadow-brand relative overflow-hidden rounded-3xl bg-linear-135 px-6 py-7 md:px-8">
      <div className="absolute -top-16 -right-16 size-64 rounded-full bg-white/6" />
      <PawPrint className="absolute right-10 -bottom-6 hidden size-36 rotate-[-18deg] fill-white/10 md:block" />
      <div className="relative">
        <p className="text-[13px] font-medium text-white/75 first-letter:uppercase">
          {today}
        </p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-white md:text-[28px]">
          {greeting()}, {firstName}
        </p>
        <p className="mt-1.5 text-sm text-white/85">
          Seus pacientes e atendimentos ficam todos aqui.
        </p>
      </div>
    </section>
  )
}
