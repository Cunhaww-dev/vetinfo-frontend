import type { Visit } from '@/types/models'
import type { VisitFilters } from './api'

// Os filtros da tela de atendimentos como ficam na URL: datas puras ("2026-11-24")
export interface VisitListFilters {
  speciesId?: string
  type?: Visit['type']
  status?: 'open' | 'finished'
  from?: string
  to?: string
  page: number
  pageSize: number
}

// Para a API: o começo e o fim do dia no relógio de quem usa, com o fuso
export const toVisitFilters = (filters: VisitListFilters): VisitFilters => ({
  speciesId: filters.speciesId,
  type: filters.type,
  status: filters.status,
  from: filters.from && new Date(`${filters.from}T00:00:00`).toISOString(),
  to: filters.to && new Date(`${filters.to}T23:59:59.999`).toISOString(),
  page: filters.page,
  pageSize: filters.pageSize,
})
