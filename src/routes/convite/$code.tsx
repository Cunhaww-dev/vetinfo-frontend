import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  HeartHandshake,
  Loader2,
  SearchX,
  Stethoscope,
  TimerOff,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { sessionQuery, useSignOut } from '@/features/auth/hooks'
import { previewInvite, type InvitePreview } from '@/features/invites/api'
import { useAcceptInvite } from '@/features/invites/hooks'
import {
  clearPendingInvite,
  savePendingInvite,
} from '@/features/invites/pending-invite'
import { PublicLayout } from '@/features/shares/components/public-layout'
import { ApiError } from '@/lib/api-client'
import { formatCrmv } from '@/features/auth/crmv'
import { formatDateTime } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'

// O link do convite (QR code ou WhatsApp). Página pública: mostra o pet e quem
// convidou antes do login. Sem conta, guarda o convite e volta aqui depois.
export const Route = createFileRoute('/convite/$code')({
  loader: async ({ params }) => {
    const code = params.code.replace(/\s/g, '').toUpperCase()
    try {
      return { code, preview: await previewInvite(code) }
    } catch (error) {
      if (error instanceof ApiError) {
        clearPendingInvite()
        return { code, error }
      }
      throw error
    }
  },
  head: () => pageTitle('Convite'),
  component: InvitePage,
})

const Card = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <div className="bg-card shadow-card animate-fade-up mx-auto mt-6 max-w-md rounded-3xl p-6 text-center md:p-8">
    <div className="bg-brand-100 text-brand-600 mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl">
      {icon}
    </div>
    {children}
  </div>
)

function InvitePage() {
  const data = Route.useLoaderData()

  if (!data.preview) {
    const gone = data.error.status === 410
    return (
      <PublicLayout>
        <Card icon={gone ? <TimerOff /> : <SearchX />}>
          <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">
            {gone ? 'Este convite não vale mais' : 'Convite não encontrado'}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {gone
              ? 'Ele venceu ou já foi usado. Peça um novo código.'
              : 'Confira as letras e os números do código.'}
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/">Ir para o VetInfo</Link>
          </Button>
        </Card>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <InviteCard code={data.code} preview={data.preview} />
    </PublicLayout>
  )
}

function InviteCard({
  code,
  preview,
}: {
  code: string
  preview: InvitePreview
}) {
  const { data: user, isPending } = useQuery(sessionQuery)
  const accept = useAcceptInvite()
  // Convite de dono: o tutor confirma que o pet é dele antes de aceitar
  const [confirmed, setConfirmed] = useState(false)
  const signOut = useSignOut()
  const navigate = useNavigate()
  const forOwner = preview.kind === 'owner'
  const pet = preview.patient.name
  // Quem pode aceitar: o tutor (convite do vet) ou o vet (QR do tutor)
  const rightType = forOwner ? 'guardian' : 'professional'

  const remember = () =>
    savePendingInvite({ code, kind: preview.kind, petName: pet })

  const onAccept = () =>
    accept.mutate(
      { code, confirm: forOwner && confirmed },
      {
        onSuccess: ({ patientId }) =>
          forOwner
            ? navigate({
                to: '/tutor/pets/$petId',
                params: { petId: patientId },
              })
            : navigate({
                to: '/patients/$patientId',
                params: { patientId },
              }),
      },
    )

  return (
    <Card icon={forOwner ? <HeartHandshake /> : <Stethoscope />}>
      <h1 className="text-[22px] leading-tight font-extrabold tracking-tight">
        {forOwner
          ? `Este é o seu pet, o ${pet}?`
          : `Acesso ao prontuário do ${pet}`}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        {forOwner ? (
          <>
            {preview.createdBy.name}
            {preview.createdBy.crmv &&
              ` (${formatCrmv(preview.createdBy.crmv)})`}{' '}
            cadastrou o {pet} ({preview.patient.species},{' '}
            {preview.patient.breed}) e convidou você para ser o tutor dele. Com
            a conta de tutor, você vê os atendimentos, as vacinas e os remédios
            dele, e escolhe quais veterinários têm acesso.
          </>
        ) : (
          <>
            {preview.createdBy.name}, tutor do {pet} ({preview.patient.species},{' '}
            {preview.patient.breed}), deu acesso ao prontuário para você. Você
            vê o histórico de todos os veterinários e escreve os seus
            atendimentos.
          </>
        )}
      </p>
      {forOwner && preview.sentTo && (
        <p className="bg-brand-50 text-brand-700 mt-3 rounded-lg px-3.5 py-2.5 text-[13px]">
          O convite foi para <strong>{preview.sentTo}</strong>. Entre ou crie a
          conta de tutor com esse e-mail.
        </p>
      )}
      <p className="text-muted-foreground mt-2 text-xs">
        Vale até {formatDateTime(preview.expiresAt)}, uma vez só.
      </p>

      <div className="mt-6 flex flex-col gap-2">
        {isPending ? (
          <Loader2 className="text-brand-500 mx-auto size-6 animate-spin" />
        ) : !user ? (
          forOwner ? (
            <>
              <Button asChild size="lg">
                <Link to="/register" onClick={remember}>
                  Criar conta de tutor
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/login" onClick={remember}>
                  Já tenho conta de tutor
                </Link>
              </Button>
            </>
          ) : (
            <Button asChild size="lg">
              <Link to="/login" onClick={remember}>
                Entrar com a conta de veterinário
              </Link>
            </Button>
          )
        ) : user.type === rightType ? (
          <>
            {forOwner && (
              <label className="border-input has-checked:border-brand-500 has-checked:bg-brand-100/50 has-focus-visible:ring-ring/50 flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[13px] transition-colors has-focus-visible:ring-3">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="accent-brand-500 mt-0.5 size-4 shrink-0"
                />
                <span>
                  Confirmo que o {pet} é meu e aceito que{' '}
                  {preview.createdBy.name} continue vendo o histórico dele.
                  Posso tirar esse acesso quando quiser.
                </span>
              </label>
            )}
            <Button
              size="lg"
              onClick={onAccept}
              disabled={accept.isPending || (forOwner && !confirmed)}
            >
              {accept.isPending && <Loader2 className="animate-spin" />}
              {forOwner ? `Sim, o ${pet} é meu` : 'Aceitar o acesso'}
            </Button>
          </>
        ) : (
          <>
            <p className="bg-warning-light text-warning-dark rounded-lg px-3.5 py-2.5 text-[13px]">
              {forOwner
                ? 'Você entrou com uma conta de veterinário. O convite é para a conta de tutor.'
                : 'Só a conta de veterinário com CRMV aceita este acesso.'}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                remember()
                signOut.mutate()
              }}
            >
              Sair e entrar com outra conta
            </Button>
          </>
        )}

        {accept.error && (
          <p
            className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
            role="alert"
          >
            {accept.error.message}
          </p>
        )}

        {user && (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/" onClick={clearPendingInvite}>
              Agora não
            </Link>
          </Button>
        )}
      </div>
    </Card>
  )
}
