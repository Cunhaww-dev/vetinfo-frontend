import type { Share, ShareStatus, ShareType } from '@/types/models'

export const TYPE_LABELS: Record<ShareType, string> = {
  guardian: 'Tutor',
  third_party: 'Estudo',
}

export const STATUS_LABELS: Record<ShareStatus, string> = {
  active: 'Ativo',
  revoked: 'Revogado',
  expired: 'Vencido',
}

export const STATUS_TONES: Record<ShareStatus, string> = {
  active: 'bg-success-light text-success-dark',
  revoked: 'bg-error-light text-error',
  expired: 'bg-muted text-muted-foreground',
}

// O código não tem limite de usos: o número só mostra quantas vezes ele foi
// aberto (o histórico completo fica na tela do código)
export const usesText = ({ usesCount }: Share) =>
  `${usesCount} ${usesCount === 1 ? 'acesso' : 'acessos'}`

// O link que a pessoa abre. Fica no endereço do front, não da API.
export const shareLink = (code: string) => `${window.location.origin}/s/${code}`

// "K7QM2XRP9A" vira "K7QM2-XRP9A", mais fácil de ditar pelo telefone
export const formatCode = (code: string) =>
  `${code.slice(0, 5)}-${code.slice(5)}`
