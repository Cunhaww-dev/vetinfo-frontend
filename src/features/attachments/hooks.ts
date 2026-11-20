import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  deleteAttachment,
  listAttachmentTypes,
  listPatientAttachments,
  listVisitAttachments,
  uploadAttachment,
  type AttachmentInput,
} from './api'

// Os tipos vêm do seed e não mudam durante a sessão
export const attachmentTypesQuery = queryOptions({
  queryKey: ['attachment-types'],
  queryFn: listAttachmentTypes,
  staleTime: Infinity,
})

// Invalidar ['attachments'] atualiza o atendimento e a ficha do paciente
export const visitAttachmentsQuery = (visitId: string) =>
  queryOptions({
    queryKey: ['attachments', { visitId }],
    queryFn: () => listVisitAttachments(visitId),
  })

export const patientAttachmentsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ['attachments', { patientId }],
    queryFn: () => listPatientAttachments(patientId),
  })

export const useAttachmentTypes = () =>
  useSuspenseQuery(attachmentTypesQuery).data

export const useVisitAttachments = (visitId: string) =>
  useSuspenseQuery(visitAttachmentsQuery(visitId)).data

export const usePatientAttachments = (patientId: string) =>
  useSuspenseQuery(patientAttachmentsQuery(patientId)).data

export const useUploadAttachment = (visitId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: AttachmentInput) => uploadAttachment(visitId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['attachments'] }),
  })
}

export const useDeleteAttachment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (attachmentId: string) => deleteAttachment(attachmentId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['attachments'] }),
  })
}
