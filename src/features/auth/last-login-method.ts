// O back grava num cookie como a pessoa entrou da última vez (plugin
// lastLoginMethod do better-auth). Não é httpOnly: o front lê para o badge.
export type LoginMethod = 'email' | 'google'

const COOKIE = 'better-auth.last_used_login_method'

export const getLastLoginMethod = (): LoginMethod | null => {
  const value = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${COOKIE}=`))
    ?.split('=')[1]
  return value === 'email' || value === 'google' ? value : null
}
