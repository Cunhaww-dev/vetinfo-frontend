import type { ReactNode } from 'react'
import { ClinicalChart } from '@/components/illustrations/clinical-chart'
import { Logo } from '@/components/logo'
import { LogoMark } from '@/components/logo-mark'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
}

// Tela dividida: formulário à esquerda, painel verde com a ilustração à direita.
// No celular, o painel some e fica só o formulário.
export const AuthLayout = ({
  title,
  description,
  children,
}: AuthLayoutProps) => (
  <main className="bg-card grid min-h-svh lg:grid-cols-[1fr_1.1fr]">
    <section className="flex flex-col px-6 py-8 sm:px-12">
      <Logo />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="text-muted-foreground mt-1.5 mb-8 text-sm">
          {description}
        </p>
        {children}
      </div>
    </section>

    <aside className="from-brand-500 to-brand-700 relative hidden overflow-hidden bg-linear-135 lg:flex lg:flex-col lg:items-center lg:justify-center lg:p-12">
      <div className="absolute -top-24 -right-24 size-80 rounded-full bg-white/6" />
      <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-white/4" />
      <LogoMark
        mono
        className="absolute -bottom-10 -left-10 h-56 w-64 rotate-[12deg] opacity-[0.08]"
      />
      <ClinicalChart className="relative w-full max-w-md" />
      <div className="relative mt-8 max-w-sm text-center">
        <p className="font-heading text-[26px] leading-tight font-extrabold text-white">
          O histórico de cada paciente num lugar só
        </p>
        <p className="mt-2 text-sm text-white/80">
          Registre o atendimento com SOAP em poucos minutos e encontre tudo
          depois, sem caderno e sem planilha.
        </p>
      </div>
    </aside>
  </main>
)
