import { createFileRoute } from '@tanstack/react-router'
import { Clock, SearchX, TimerOff } from 'lucide-react'
import { CodeForm } from '@/features/shares/components/code-form'
import { PublicLayout } from '@/features/shares/components/public-layout'
import { SharedRecordView } from '@/features/shares/components/shared-record-view'
import { openSharedRecord } from '@/features/shares/api'
import { ApiError } from '@/lib/api-client'
import { formatDateTime } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

// Página pública, sem sessão. Cada abertura conta 1 uso do código, então:
// - o loader roda uma vez só (staleTime infinito, sem recarregar ao voltar)
// - nenhum <Link> do app aponta para cá (o preload também contaria um uso)
export const Route = createFileRoute('/s/$code')({
  loader: async ({ params }) => {
    try {
      return { record: await openSharedRecord(params.code.toUpperCase()) }
    } catch (error) {
      if (error instanceof ApiError) return { error }
      throw error
    }
  },
  staleTime: Infinity,
  shouldReload: false,
  head: ({ loaderData }) =>
    pageTitle(
      loaderData?.record?.patients.map(({ name }) => name).join(', ') ||
        'Prontuário compartilhado',
    ),
  component: SharedRecordPage,
})

function SharedRecordPage() {
  const data = Route.useLoaderData()

  if (!data.record) {
    // 410: existiu, mas venceu, foi revogado ou acabou os usos
    const gone = data.error.status === 410
    const Icon = gone ? TimerOff : SearchX
    return (
      <PublicLayout>
        <div className="bg-card shadow-card mx-auto mt-6 max-w-md rounded-3xl p-6 text-center md:p-8">
          <div className="bg-error-light text-error mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl">
            <Icon className="size-7" />
          </div>
          <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">
            {gone ? 'Este código não vale mais' : 'Código não encontrado'}
          </h1>
          <p className="text-muted-foreground mt-1 mb-6 text-sm">
            {gone
              ? 'Ele venceu, foi revogado ou chegou ao limite de acessos. Peça um novo ao veterinário.'
              : 'Confira as letras e os números e tente de novo.'}
          </p>
          <div className="text-left">
            <CodeForm />
          </div>
        </div>
      </PublicLayout>
    )
  }

  const { record } = data
  return (
    <PublicLayout>
      <div className="animate-fade-up flex flex-col gap-5">
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <Clock className="size-4" />
          {record.type === 'guardian'
            ? 'Acesso do tutor'
            : 'Acesso para estudo, sem os dados do tutor'}
          {' · '}
          válido até {formatDateTime(record.expiresAt)}
        </p>
        <SharedRecordView record={record} />
        <p className="text-muted-foreground py-6 text-center text-xs">
          Prontuário compartilhado pelo veterinário com o VetInfo. Ninguém pode
          mudar os dados por esta página.
        </p>
      </div>
    </PublicLayout>
  )
}
