import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createVisit,
  deleteVisit,
  finishVisit,
  getLatestVitalSigns,
  getVisit,
  listRecentPatients,
  listVisits,
  searchVisits,
  updateVisit,
  updateVisitSoap,
  type VisitFilters,
  type VisitInput,
} from './api'
import type { Soap } from '@/types/models'

// Invalidar ['visits'] atualiza o histórico e os detalhes de uma vez
export const patientVisitsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['visits', { patientId }],
    queryFn: () => listVisits(patientId),
  })

export const visitQuery = (visitId: string) =>
  queryOptions({
    queryKey: ['visits', visitId],
    queryFn: () => getVisit(visitId),
  })

// A chave começa com 'visits': um atendimento novo ou editado já atualiza a lista
export const recentPatientsQuery = queryOptions({
  queryKey: ['visits', 'recent'],
  queryFn: () => listRecentPatients(3),
})

// O atendimento rápido mostra mais recentes que a sidebar
export const quickVisitRecentQuery = queryOptions({
  queryKey: ['visits', 'recent', 6],
  queryFn: () => listRecentPatients(6),
})

// A chave começa com 'visits': criar, editar ou apagar já atualiza a tela
export const visitSearchQuery = (filters: VisitFilters) =>
  queryOptions({
    queryKey: ['visits', 'search', filters],
    queryFn: () => searchVisits(filters),
  })

export const useVisitSearch = (filters: VisitFilters) =>
  useSuspenseQuery(visitSearchQuery(filters)).data

export const latestVitalSignsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['vital-signs', patientId],
    queryFn: () => getLatestVitalSigns(patientId),
  })

export const usePatientVisits = (patientId: string) =>
  useSuspenseQuery(patientVisitsQuery(patientId)).data

export const useVisit = (visitId: string) =>
  useSuspenseQuery(visitQuery(visitId)).data

export const useLatestVitalSigns = (patientId: string) =>
  useSuspenseQuery(latestVitalSignsQuery(patientId)).data

// Um atendimento novo ou editado pode mudar os últimos sinais vitais
const useInvalidateVisits = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['visits'] }),
      queryClient.invalidateQueries({ queryKey: ['vital-signs'] }),
    ])
}

export const useCreateVisit = (patientId: string) => {
  const invalidate = useInvalidateVisits()

  return useMutation({
    mutationFn: (input: VisitInput) => createVisit(patientId, input),
    onSuccess: invalidate,
  })
}

export const useUpdateVisit = (visitId: string) => {
  const invalidate = useInvalidateVisits()

  return useMutation({
    mutationFn: (input: VisitInput) => updateVisit(visitId, input),
    onSuccess: invalidate,
  })
}

export const useUpdateVisitSoap = (visitId: string) => {
  const invalidate = useInvalidateVisits()

  return useMutation({
    mutationFn: (soap: Partial<Soap>) => updateVisitSoap(visitId, soap),
    onSuccess: invalidate,
  })
}

export const useFinishVisit = (visitId: string) => {
  const invalidate = useInvalidateVisits()

  return useMutation({
    mutationFn: () => finishVisit(visitId),
    onSuccess: invalidate,
  })
}

// Apagar o atendimento esconde tudo o que estava nele. Por isso
// a ficha do paciente recarrega as medicações, vacinas e anexos também.
// As consultas do próprio atendimento apagado ficam de fora: elas dariam 404
// enquanto a tela ainda está aberta, antes de ir para a ficha.
const isFromVisit = (key: readonly unknown[], visitId: string) =>
  key[1] === visitId ||
  (typeof key[1] === 'object' &&
    key[1] !== null &&
    'visitId' in key[1] &&
    key[1].visitId === visitId)

export const useDeleteVisit = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (visitId: string) => deleteVisit(visitId),
    onSuccess: (_, visitId) =>
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          [
            'visits',
            'vital-signs',
            'medications',
            'vaccines',
            'attachments',
          ].includes(queryKey[0] as string) && !isFromVisit(queryKey, visitId),
      }),
  })
}
