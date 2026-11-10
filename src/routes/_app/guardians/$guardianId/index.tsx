import { createFileRoute } from '@tanstack/react-router'
import { BackLink } from '@/components/back-link'
import { GuardianDetails } from '@/features/guardians/components/guardian-details'
import { guardianQuery } from '@/features/guardians/hooks'

export const Route = createFileRoute('/_app/guardians/$guardianId/')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(guardianQuery(params.guardianId)),
  component: GuardianPage,
})

function GuardianPage() {
  const { guardianId } = Route.useParams()

  return (
    <div className="animate-fade-up">
      <BackLink to="/guardians">Tutores</BackLink>
      <GuardianDetails guardianId={guardianId} />
    </div>
  )
}
