// O convite que a pessoa abriu antes de entrar ou criar a conta.
// Depois do login (com senha ou Google), as rotas logadas voltam para ele.
// Fica só na aba (sessionStorage): fechar o navegador esquece o convite.
const KEY = 'vetinfo.pendingInvite'

export interface PendingInvite {
  code: string
  kind: 'owner' | 'vet'
  petName: string
}

export const savePendingInvite = (invite: PendingInvite) =>
  sessionStorage.setItem(KEY, JSON.stringify(invite))

export const getPendingInvite = (): PendingInvite | null => {
  try {
    const value = sessionStorage.getItem(KEY)
    return value ? (JSON.parse(value) as PendingInvite) : null
  } catch {
    return null
  }
}

export const clearPendingInvite = () => sessionStorage.removeItem(KEY)

// O link que vai no QR code e no WhatsApp
export const inviteLink = (code: string) =>
  `${window.location.origin}/convite/${code}`

// "K7MXQ2PA9R" vira "K7MXQ 2PA9R": mais fácil de ler e digitar
export const formatInviteCode = (code: string) =>
  `${code.slice(0, 5)} ${code.slice(5)}`
