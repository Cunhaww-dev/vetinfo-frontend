import { createFileRoute } from '@tanstack/react-router'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { patientsQuery, usePatients } from '@/features/patients/hooks'
import { ShareDetails } from '@/features/shares/components/share-details'
import { shareQuery, useShare } from '@/features/shares/hooks'
import { formatCode } from '@/features/shares/labels'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/shares/$shareId')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(shareQuery(params.shareId)),
      queryClient.fetchQuery(patientsQuery),
    ]),
  head: ({ loaderData }) =>
    pageTitle(
      loaderData ? `Código ${formatCode(loaderData[0].code)}` : 'Código',
    ),
  component: SharePage,
})

function SharePage() {
  const { shareId } = Route.useParams()
  const share = useShare(shareId)
  const patients = usePatients()
  useBreadcrumb([
    { label: 'Compartilhamentos', to: '/shares' },
    { label: formatCode(share.code) },
  ])

  return (
    <div className="animate-fade-up mx-auto max-w-5xl">
      <ShareDetails shareId={shareId} patients={patients} />
    </div>
  )
}
