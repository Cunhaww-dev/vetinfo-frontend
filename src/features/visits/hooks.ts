import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createVisit,
  getLatestVitalSigns,
  getVisit,
  listRecentPatients,
  listVisits,
  updateVisit,
  type VisitInput,
} from './api'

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
