// Os mesmos tipos e o mesmo limite do back. O back confere os bytes do
// arquivo de novo: aqui é só para a pessoa saber antes de esperar o envio.
export const ACCEPTED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]

export const MAX_SIZE_MB = 10

export const isImage = (contentType: string) => contentType.startsWith('image/')

// 182044 vira "178 KB", e 2400000 vira "2,3 MB"
export const formatSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}

// Confere o arquivo escolhido. Devolve o erro, ou null se está tudo certo.
export const checkFile = (
  file: File,
  maxSizeMb = MAX_SIZE_MB,
  types = ACCEPTED_TYPES,
) => {
  if (!types.includes(file.type))
    return types.includes('application/pdf')
      ? 'Envie um PDF ou uma imagem (JPEG, PNG ou WEBP).'
      : 'Envie uma imagem JPEG, PNG ou WEBP.'
  if (file.size > maxSizeMb * 1024 * 1024)
    return `O arquivo tem ${formatSize(file.size)}. O limite é ${maxSizeMb} MB.`
  return null
}
