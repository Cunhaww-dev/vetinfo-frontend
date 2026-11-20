import type { Share, ShareStatus, ShareType } from '@/types/models'

export const TYPE_LABELS: Record<ShareType, string> = {
  guardian: 'Tutor',
  third_party: 'Estudo',
}

export const STATUS_LABELS: Record<ShareStatus, string> = {
  active: 'Ativo',
  revoked: 'Revogado',
  expired: 'Vencido',
  exhausted: 'Sem usos',
}

export const STATUS_TONES: Record<ShareStatus, string> = {
  active: 'bg-success-light text-success-dark',
  revoked: 'bg-error-light text-error',
  expired: 'bg-muted text-muted-foreground',
  exhausted: 'bg-warning-light text-warning-dark',
}

// "3 de 10 usos" ou "3 usos" quando não tem limite
export const usesText = ({ usesCount, maxUses }: Share) =>
  maxUses === null
    ? `${usesCount} ${usesCount === 1 ? 'acesso' : 'acessos'}`
    : `${usesCount} de ${maxUses} ${maxUses === 1 ? 'acesso' : 'acessos'}`

// O link que a pessoa abre. Fica no endereço do front, não da API.
export const shareLink = (code: string) => `${window.location.origin}/s/${code}`

// "K7QM2XRP9A" vira "K7QM2-XRP9A", mais fácil de ditar pelo telefone
export const formatCode = (code: string) =>
  `${code.slice(0, 5)}-${code.slice(5)}`
