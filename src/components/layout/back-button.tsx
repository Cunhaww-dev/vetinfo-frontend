import { Hint } from '@/components/hint'
import {
  useCanGoBack,
  useLocation,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCrumbs } from './use-breadcrumb'

// Volta para a tela anterior, como o botão do navegador.
// Se a pessoa abriu a tela direto (link ou F5), não há tela anterior no app:
// aí o botão sobe um nível no caminho do breadcrumb.
export const BackButton = () => {
  const router = useRouter()
  const navigate = useNavigate()
  const canGoBack = useCanGoBack()
  const { pathname } = useLocation()
  const crumbs = useCrumbs()

  if (pathname === '/') return null

  const goBack = () => {
    if (canGoBack) return router.history.back()
    const parent = crumbs.slice(0, -1).findLast((crumb) => crumb.to)
    navigate(parent ? { to: parent.to, params: parent.params } : { to: '/' })
  }

  return (
    <Hint label="Voltar" side="bottom">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={goBack}
        aria-label="Voltar"
        className="text-muted-foreground"
      >
        <ArrowLeft />
      </Button>
    </Hint>
  )
}
