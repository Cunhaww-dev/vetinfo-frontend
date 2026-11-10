import { useRouterState } from '@tanstack/react-router'

// O loader de cada rota busca os dados antes de abrir a tela. Sem esta
// barra, a tela antiga fica parada e parece que o clique não funcionou.
export const LoadingBar = () => {
  const isLoading = useRouterState({ select: (state) => state.isLoading })
  if (!isLoading) return null

  return (
    <div
      role="progressbar"
      aria-label="Carregando"
      className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"
    >
      <div className="bg-brand-500 animate-loading-bar h-full w-2/5 -translate-x-full motion-reduce:hidden" />
    </div>
  )
}
