import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createConsent,
  listConsents,
  revokeConsent,
  type ConsentInput,
} from './api'

export const consentsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['consents', { patientId }],
    queryFn: () => listConsents(patientId),
  })

export const useConsents = (patientId: string) =>
  useSuspenseQuery(consentsQuery(patientId)).data

// O consentimento decide quais pacientes aparecem nos códigos de estudo.
// Por isso a mudança também atualiza os códigos.
const useInvalidateConsents = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['consents'] }),
      queryClient.invalidateQueries({ queryKey: ['shares'] }),
    ])
}

export const useCreateConsent = (patientId: string) => {
  const invalidate = useInvalidateConsents()

  return useMutation({
    mutationFn: (input: ConsentInput) => createConsent(patientId, input),
    onSuccess: invalidate,
  })
}

export const useRevokeConsent = () => {
  const invalidate = useInvalidateConsents()

  return useMutation({
    mutationFn: (consentId: string) => revokeConsent(consentId),
    onSuccess: invalidate,
  })
}
