import { Link, type ErrorComponentProps } from '@tanstack/react-router'
import { CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Aparece no lugar da tela quando o loader ou o componente falha.
// A mensagem já vem em português (ApiError usa o error-messages.ts).
export const RouteError = ({ error, reset }: ErrorComponentProps) => (
  <div className="bg-card shadow-card animate-fade-up flex flex-col items-center rounded-2xl px-6 py-12 text-center">
    <div className="bg-error-light text-error mb-4 flex size-12 items-center justify-center rounded-xl">
      <CircleAlert className="size-6" />
    </div>
    <h2 className="text-base font-bold">Não deu para abrir esta tela</h2>
    <p className="text-muted-foreground mt-1 max-w-sm">
      {error instanceof Error
        ? error.message
        : 'Algo deu errado. Tente de novo.'}
    </p>
    <div className="mt-5 flex gap-3">
      <Button variant="outline" onClick={reset}>
        Tentar de novo
      </Button>
      <Button asChild>
        <Link to="/">Ir para o início</Link>
      </Button>
    </div>
  </div>
)
