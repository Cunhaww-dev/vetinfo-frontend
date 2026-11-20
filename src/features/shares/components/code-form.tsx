import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCode } from '../labels'

// O código tem 10 letras e números, sem os que confundem (0, O, 1, I, L).
// A pessoa pode digitar com traço, espaço ou minúscula: o form limpa.
const cleanCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10)

export const CodeForm = ({ initialError }: { initialError?: string }) => {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState(initialError)

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.length !== 10)
          return setError('O código tem 10 letras e números.')
        navigate({ to: '/s/$code', params: { code } })
      }}
    >
      <label htmlFor="share-code" className="text-[13px] font-semibold">
        Código de acesso
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <KeyRound className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
          <Input
            id="share-code"
            value={code.length > 5 ? formatCode(code) : code}
            onChange={(event) => {
              setCode(cleanCode(event.target.value))
              setError(undefined)
            }}
            placeholder="K7QM2-XRP9A"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={!!error}
            className="h-12 pl-10 font-mono text-lg tracking-widest uppercase"
          />
        </div>
        <Button type="submit" size="lg" className="h-12">
          Abrir
          <ArrowRight />
        </Button>
      </div>
      {error && (
        <p className="text-error text-xs" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
