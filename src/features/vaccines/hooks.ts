import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createVaccine,
  deleteVaccine,
  listDueVaccines,
  listPatientVaccines,
  listVisitVaccines,
  updateVaccine,
  type VaccineInput,
} from './api'

// Invalidar ['vaccines'] atualiza a ficha, o atendimento e o lembrete da home
export const patientVaccinesQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['vaccines', { patientId }],
    queryFn: () => listPatientVaccines(patientId),
  })

export const visitVaccinesQuery = (visitId: string) =>
  queryOptions({
    queryKey: ['vaccines', { visitId }],
    queryFn: () => listVisitVaccines(visitId),
  })

// A home mostra os próximos 30 dias (o padrão do back)
export const dueVaccinesQuery = queryOptions({
  queryKey: ['vaccines', 'due'],
  queryFn: () => listDueVaccines(30),
})

export const usePatientVaccines = (patientId: string) =>
  useSuspenseQuery(patientVaccinesQuery(patientId)).data

export const useVisitVaccines = (visitId: string) =>
  useSuspenseQuery(visitVaccinesQuery(visitId)).data

export const useDueVaccines = () => useSuspenseQuery(dueVaccinesQuery).data

const useInvalidateVaccines = () => {
  const queryClient = useQueryClient()
  // A dose nova (ou apagada) muda também as notificações do sino
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['vaccines'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ])
}

export const useCreateVaccine = (patientId: string, visitId: string | null) => {
  const invalidate = useInvalidateVaccines()

  return useMutation({
    mutationFn: (input: VaccineInput) =>
      createVaccine(patientId, { ...input, visitId }),
    onSuccess: invalidate,
  })
}

export const useUpdateVaccine = (vaccineId: string) => {
  const invalidate = useInvalidateVaccines()

  return useMutation({
    mutationFn: (input: VaccineInput) => updateVaccine(vaccineId, input),
    onSuccess: invalidate,
  })
}

export const useDeleteVaccine = () => {
  const invalidate = useInvalidateVaccines()

  return useMutation({
    mutationFn: (id: string) => deleteVaccine(id),
    onSuccess: invalidate,
  })
}
