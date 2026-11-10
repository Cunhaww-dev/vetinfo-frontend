import { useEffect, useMemo, useSyncExternalStore } from 'react'

// "Abertos há pouco": os últimos pacientes que a pessoa abriu.
// Por enquanto fica no navegador (localStorage). Vale só neste navegador e
// some em outro PC. O pedido para o back fazer isso está no backlog.

export interface RecentPatient {
  id: string
  name: string
  // Nome da espécie, para o ícone. Assim a sidebar não precisa do catálogo.
  species: string
}

const LIMIT = 3

// Uma chave por usuário: duas pessoas no mesmo PC não veem os pacientes da outra
const storageKey = (userId: string) => `vetinfo:recent-patients:${userId}`

const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// O localStorage pode falhar (aba anônima, cota cheia). Aí a lista fica vazia.
const readRaw = (userId: string) => {
  try {
    return localStorage.getItem(storageKey(userId)) ?? '[]'
  } catch {
    return '[]'
  }
}

const parse = (raw: string): RecentPatient[] => {
  try {
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

const remember = (userId: string, patient: RecentPatient) => {
  const list = [
    patient,
    ...parse(readRaw(userId)).filter(({ id }) => id !== patient.id),
  ].slice(0, LIMIT)
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(list))
  } catch {
    return
  }
  listeners.forEach((listener) => listener())
}

export const useRecentPatients = (userId: string) => {
  // O snapshot é o texto: ele só muda quando a lista muda de verdade
  const raw = useSyncExternalStore(subscribe, () => readRaw(userId))
  return useMemo(() => parse(raw), [raw])
}

// Chamado na tela do paciente: ele vai para o topo da lista
export const useRememberPatient = (userId: string, patient: RecentPatient) => {
  const { id, name, species } = patient
  useEffect(() => {
    remember(userId, { id, name, species })
  }, [userId, id, name, species])
}
