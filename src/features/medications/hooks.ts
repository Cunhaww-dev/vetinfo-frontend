import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createMedication,
  deleteMedication,
  listPatientMedications,
  listVisitMedications,
  stopMedication,
  updateMedication,
  type MedicationInput,
} from './api'

// Invalidar ['medications'] atualiza o atendimento e a ficha do paciente
export const visitMedicationsQuery = (visitId: string) =>
  queryOptions({
    queryKey: ['medications', { visitId }],
    queryFn: () => listVisitMedications(visitId),
  })

export const patientMedicationsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['medications', { patientId }],
    queryFn: () => listPatientMedications(patientId),
  })

export const useVisitMedications = (visitId: string) =>
  useSuspenseQuery(visitMedicationsQuery(visitId)).data

export const usePatientMedications = (patientId: string) =>
  useSuspenseQuery(patientMedicationsQuery(patientId)).data

const useInvalidateMedications = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['medications'] })
}

export const useCreateMedication = (visitId: string) => {
  const invalidate = useInvalidateMedications()

  return useMutation({
    mutationFn: (input: MedicationInput) => createMedication(visitId, input),
    onSuccess: invalidate,
  })
}

export const useUpdateMedication = (medicationId: string) => {
  const invalidate = useInvalidateMedications()

  return useMutation({
    mutationFn: (input: MedicationInput) =>
      updateMedication(medicationId, input),
    onSuccess: invalidate,
  })
}

export const useStopMedication = () => {
  const invalidate = useInvalidateMedications()

  return useMutation({
    mutationFn: ({ id, stoppedAt }: { id: string; stoppedAt: string }) =>
      stopMedication(id, stoppedAt),
    onSuccess: invalidate,
  })
}

export const useDeleteMedication = () => {
  const invalidate = useInvalidateMedications()

  return useMutation({
    mutationFn: (id: string) => deleteMedication(id),
    onSuccess: invalidate,
  })
}
