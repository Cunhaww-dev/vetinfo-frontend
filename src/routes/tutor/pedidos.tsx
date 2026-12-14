import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/components/page-header'
import { ReceivedRequestCard } from '@/features/access-requests/components/received-request-card'
import { receivedRequestsQuery } from '@/features/access-requests/hooks'
import { myPetsQuery, useMyPets } from '@/features/my-pets/hooks'
import { pageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/tutor/pedidos')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(receivedRequestsQuery),
      queryClient.ensureQueryData(myPetsQuery),
    ]),
  head: () => pageTitle('Pedidos de acesso'),
  component: RequestsPage,
})

function RequestsPage() {
  const { data: requests } = useSuspenseQuery(receivedRequestsQuery)
  const pets = useMyPets()

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Pedidos de acesso"
        description="Veterinários que pediram para ver o histórico dos seus pets. Você escolhe os pets, e tira o acesso quando quiser."
      />
      {requests.length === 0 ? (
        <div className="bg-card shadow-card rounded-2xl p-6 text-center">
          <p className="font-bold">Nenhum pedido agora</p>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            Quando um veterinário pedir para ver os seus pets, o pedido aparece
            aqui e no seu e-mail.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {requests.map((request) => (
            <ReceivedRequestCard
              key={request.id}
              request={request}
              pets={pets}
            />
          ))}
        </div>
      )}
    </div>
  )
}
