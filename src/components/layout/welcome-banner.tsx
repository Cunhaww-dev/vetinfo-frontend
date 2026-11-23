import { LogoMark } from '@/components/logo-mark'
import { useCurrentUser } from '@/features/auth/hooks'

const greeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

// O único gradiente do app: o banner de boas-vindas, com a marca ao fundo
export const WelcomeBanner = () => {
  const user = useCurrentUser()
  // "Dra. Ana Souza" vira "Dra. Ana": o título sozinho fica estranho
  const [first, second] = user.name.split(' ')
  const firstName =
    /^dra?\.?$/i.test(first) && second ? `${first} ${second}` : first
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <section className="from-brand-500 to-brand-700 shadow-brand relative overflow-hidden rounded-3xl bg-linear-135 px-6 py-7 md:px-8">
      <div className="absolute -top-16 -right-16 size-64 rounded-full bg-white/6" />
      <LogoMark
        mono
        className="absolute right-8 -bottom-8 hidden h-44 w-52 rotate-[-10deg] opacity-[0.12] md:block"
      />
      <div className="relative">
        <p className="text-[13px] font-medium text-white/75 first-letter:uppercase">
          {today}
        </p>
        <p className="font-heading mt-1 text-2xl font-extrabold text-white md:text-[30px]">
          {greeting()}, {firstName}
        </p>
        <p className="mt-1.5 text-sm text-white/85">
          O histórico de cada paciente, com carinho e num lugar só.
        </p>
      </div>
    </section>
  )
}
