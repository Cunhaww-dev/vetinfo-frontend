import { api } from '@/lib/api-client'
import type { Attachment, AttachmentType } from '@/types/models'

export interface AttachmentInput {
  file: File
  typeId: string
  description: string
}

export const listAttachmentTypes = () =>
  api<AttachmentType[]>('/attachment-types')

export const listVisitAttachments = (visitId: string) =>
  api<Attachment[]>(`/visits/${visitId}/attachments`)

export const listPatientAttachments = (patientId: string) =>
  api<Attachment[]>(`/patients/${patientId}/attachments`)

// O arquivo vai em multipart/form-data, com os outros campos do lado
export const uploadAttachment = (
  visitId: string,
  { file, typeId, description }: AttachmentInput,
) => {
  const form = new FormData()
  form.append('file', file)
  form.append('typeId', typeId)
  if (description.trim()) form.append('description', description.trim())
  return api<Attachment>(`/visits/${visitId}/attachments`, {
    method: 'POST',
    body: form,
  })
}

export const deleteAttachment = (attachmentId: string) =>
  api<null>(`/attachments/${attachmentId}`, { method: 'DELETE' })
