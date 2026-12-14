// O cookie da sessão vale para o navegador todo. Se a pessoa entra com outra
// conta em outra aba, esta aba passa a falar com o back como a outra conta, e o
// back responde 403 (WRONG_ACCOUNT_TYPE). Para não chegar nisso: cada aba grava
// quem está logado, e as outras abas recarregam quando o valor muda.
const KEY = 'vetinfo:session-user'

let current: string | undefined

// Chamado a cada leitura da sessão. null = ninguém logado.
export function rememberSessionUser(userId: string | null) {
  current = userId ?? ''
  try {
    if (localStorage.getItem(KEY) !== current)
      localStorage.setItem(KEY, current)
  } catch {
    // Sem localStorage (aba anônima com bloqueio): segue sem avisar
  }
}

// O evento "storage" só chega nas outras abas, nunca na que gravou
export function watchSessionUser() {
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY || current === undefined) return
    if ((event.newValue ?? '') !== current) window.location.reload()
  })
}
