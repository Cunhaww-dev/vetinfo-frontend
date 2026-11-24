import type { QueryClient } from '@tanstack/react-query'

// Estas consultas não mudam quando um registro é apagado
const STATIC_KEYS = ['session', 'catalog', 'attachment-types']

// Depois de apagar um paciente ou um tutor, quase tudo pode mudar: as listas,
// os atendimentos, as vacinas que vencem e os códigos (o back revoga os códigos dele).
// As consultas do próprio registro apagado ficam só marcadas como velhas, sem buscar
// de novo: com a tela dele ainda aberta, a busca daria 404. Se a pessoa voltar
// para a tela, o loader busca de novo e mostra "não encontrado".
export const invalidateAfterDelete = (
  queryClient: QueryClient,
  field: 'patientId' | 'guardianId',
  id: string,
) => {
  const isOwn = (key: readonly unknown[]) =>
    key[1] === id ||
    (typeof key[1] === 'object' &&
      key[1] !== null &&
      (key[1] as Record<string, unknown>)[field] === id)

  return Promise.all([
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) => isOwn(queryKey),
      refetchType: 'none',
    }),
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) =>
        !STATIC_KEYS.includes(queryKey[0] as string) && !isOwn(queryKey),
    }),
  ])
}
