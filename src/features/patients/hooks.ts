import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createPatient,
  deletePatient,
  getPatient,
  listPatients,
  removePatientPhoto,
  updatePatient,
  uploadPatientPhoto,
  type PatientInput,
} from './api'
import { invalidateAfterDelete } from '@/lib/invalidate-after-delete'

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

// A foto aparece na ficha e nos cards. O photoUrl muda (?v=) a cada troca,
// então o navegador não mostra a foto velha do cache.
export const useChangePatientPhoto = (patientId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File | null) =>
      file
        ? uploadPatientPhoto(patientId, file)
        : removePatientPhoto(patientId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] }),
  })
}

export const useDeletePatient = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patientId: string) => deletePatient(patientId),
    onSuccess: (_, patientId) =>
      invalidateAfterDelete(queryClient, 'patientId', patientId),
  })
}
