import { createFileRoute } from '@tanstack/react-router'
import { CodeForm } from '@/features/shares/components/code-form'
import { PublicLayout } from '@/features/shares/components/public-layout'
import { pageTitle } from '@/lib/page-title'

// Página pública: quem recebeu só o código (pelo telefone, num papel) abre aqui
export const Route = createFileRoute('/s/')({
  head: () => pageTitle('Abrir prontuário'),
  component: () => (
    <PublicLayout>
      <div className="bg-card shadow-card mx-auto mt-6 max-w-md rounded-3xl p-6 md:p-8">
        <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">
          Abrir prontuário
        </h1>
        <p className="text-muted-foreground mt-1 mb-6 text-sm">
          Digite o código que o veterinário enviou para você.
        </p>
        <CodeForm />
      </div>
    </PublicLayout>
  ),
})
