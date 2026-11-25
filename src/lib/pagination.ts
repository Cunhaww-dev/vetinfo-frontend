// O padrão de paginação do sistema. O back aceita os mesmos tamanhos.
export const PAGE_SIZES = [10, 20, 30, 40, 50] as const
export const DEFAULT_PAGE_SIZE = 10

export const isPageSize = (value: unknown) =>
  PAGE_SIZES.some((size) => size === Number(value))
