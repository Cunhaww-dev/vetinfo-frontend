import { createFileRoute } from '@tanstack/react-router'
import { Send } from 'lucide-react'
import { useState } from 'react'
import { useBreadcrumb } from '@/components/layout/use-breadcrumb'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { RequestAccessDialog } from '@/features/access-requests/components/request-access-dialog'
import { SentRequestList } from '@/features/access-requests/components/sent-request-list'
import { sentRequestsQuery } from '@/features/access-requests/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/_app/access-requests')({
  loader: ({ context: { queryClient } }) =>
    queryClient.fetchQuery(sentRequestsQuery),
  head: () => pageTitle('Pedidos de acesso'),
  component: AccessRequestsPage,
})

function AccessRequestsPage() {
  const [open, setOpen] = useState(false)
  useBreadcrumb([{ label: 'Pedidos de acesso' }])

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Pedidos de acesso"
        description="Peça ao tutor para ver os pets dele. Ele escolhe quais pets libera."
        action={
          <Button onClick={() => setOpen(true)}>
            <Send />
            Pedir acesso
          </Button>
        }
      />
      <SentRequestList />
      <RequestAccessDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}
