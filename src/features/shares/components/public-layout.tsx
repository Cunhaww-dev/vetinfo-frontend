import { Eye } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '@/components/logo'

// A moldura das páginas públicas: sem sidebar e sem sessão
export const PublicLayout = ({ children }: { children: ReactNode }) => (
  <div className="bg-background min-h-svh">
    <header className="bg-card/90 sticky top-0 z-10 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4 md:px-6">
        <Logo compact subtitle="Prontuário compartilhado" />
        <span className="bg-muted text-muted-foreground flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <Eye className="size-3.5" />
          Somente leitura
        </span>
      </div>
    </header>
    <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
      {children}
    </main>
  </div>
)
