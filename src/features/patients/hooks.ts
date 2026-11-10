import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createPatient,
  getPatient,
  listPatients,
  updatePatient,
  type PatientInput,
} from './api'

// Igual aos tutores: invalidar ['patients'] atualiza todas as listas e detalhes
export const patientsQuery = queryOptions({
  queryKey: ['patients'],
  queryFn: () => listPatients(),
})

export const guardianPatientsQuery = (guardianId: string) =>
  queryOptions({
    queryKey: ['patients', { guardianId }],
    queryFn: () => listPatients(guardianId),
  })

export const patientQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['patients', patientId],
    queryFn: () => getPatient(patientId),
  })

export const usePatients = () => useSuspenseQuery(patientsQuery).data

export const useGuardianPatients = (guardianId: string) =>
  useSuspenseQuery(guardianPatientsQuery(guardianId)).data

export const usePatient = (patientId: string) =>
  useSuspenseQuery(patientQuery(patientId)).data

export const useCreatePatient = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: PatientInput) => createPatient(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] }),
  })
}

export const useUpdatePatient = (patientId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: PatientInput) => updatePatient(patientId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['patients'] }),
        // A lista "Atendidos há pouco" da sidebar mostra o nome do paciente
        queryClient.invalidateQueries({ queryKey: ['visits', 'recent'] }),
      ]),
  })
}
