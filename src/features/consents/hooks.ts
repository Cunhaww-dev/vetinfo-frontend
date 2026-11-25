import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createConsent,
  listConsentedPatients,
  listConsents,
  revokeConsent,
  type ConsentInput,
} from './api'

export const consentsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['consents', { patientId }],
    queryFn: () => listConsents(patientId),
  })

// A chave começa com 'consents': registrar ou revogar já atualiza esta lista
export const consentedPatientsQuery = queryOptions({
  queryKey: ['consents', 'active'],
  queryFn: listConsentedPatients,
  select: ({ patientIds }) => patientIds,
})

export const useConsentedPatients = () =>
  useSuspenseQuery(consentedPatientsQuery).data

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
