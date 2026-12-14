// O "next" vem da URL (link do e-mail). Só caminho do próprio app:
// "//site.com" ou "https://..." nunca viram destino.
export const safeNextPath = (value: unknown): string | undefined =>
  typeof value === 'string' &&
  value.startsWith('/') &&
  !value.startsWith('//') &&
  value.length <= 200
    ? value
    : undefined
