import { Link } from '@tanstack/react-router'
import { PawPrint } from '@/components/illustrations/paw-print'
import { Button } from '@/components/ui/button'

// Endereço que não existe. Ex.: /pacientes no lugar de /patients
export const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
    <div className="bg-brand-100 mb-6 flex size-28 items-center justify-center rounded-full">
      <PawPrint className="fill-brand-500 size-14 rotate-[-18deg]" />
    </div>
    <h1 className="text-2xl font-extrabold tracking-tight">
      Página não encontrada
    </h1>
    <p className="text-muted-foreground mt-2 max-w-sm text-sm">
      O endereço pode estar errado, ou a página mudou de lugar.
    </p>
    <Button asChild className="mt-6">
      <Link to="/">Ir para o início</Link>
    </Button>
  </div>
)
