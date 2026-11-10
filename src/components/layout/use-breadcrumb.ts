import type { LinkProps } from '@tanstack/react-router'
import { useLayoutEffect, useSyncExternalStore } from 'react'

// Um passo do caminho. Sem `to`, é a tela atual (o último passo).
export type Crumb = { label: string } & Partial<
  Pick<LinkProps, 'to' | 'params'>
>

// Cada tela diz o próprio caminho, e o header mostra.
// As rotas de pacientes não são aninhadas (a lista e o detalhe são irmãs),
// então o caminho não sai da árvore de rotas: a tela precisa dizer.
let crumbs: Crumb[] = []
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Uso, dentro da tela: useBreadcrumb([{ label: 'Pacientes', to: '/patients' }, { label: patient.name }])
export const useBreadcrumb = (items: Crumb[]) => {
  // O texto serve de dependência: a lista nova a cada render não dispara de novo
  const key = JSON.stringify(items)
  // LayoutEffect: troca o caminho antes de pintar, sem piscar o da tela anterior
  useLayoutEffect(() => {
    crumbs = JSON.parse(key)
    listeners.forEach((listener) => listener())
  }, [key])
}

// O header lê o caminho atual daqui
export const useCrumbs = () => useSyncExternalStore(subscribe, () => crumbs)
