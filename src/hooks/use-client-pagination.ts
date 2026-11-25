import { useState } from 'react'
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination'

// Para as listas que já vêm inteiras do cache (tutores, pacientes): a página
// é cortada aqui. Mudar a busca ou o filtro (resetKey) volta para a página 1.
export const useClientPagination = <T>(items: T[], resetKey: string) => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE)
  const [lastKey, setLastKey] = useState(resetKey)
  if (lastKey !== resetKey) {
    setLastKey(resetKey)
    setPage(1)
  }

  // Apagou o último item da última página: fica na página que ainda existe
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(page, pages)

  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pageSize,
    total: items.length,
    onPageChange: setPage,
    onPageSizeChange: (size: number) => {
      setPageSize(size)
      setPage(1)
    },
  }
}
