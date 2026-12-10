import { useNavigate } from '@tanstack/react-router'
import { QrCode } from 'lucide-react'
import { useState } from 'react'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

// O tutor mostra o QR code na clínica. Sem câmera, o vet digita o código.
export const CodeEntryDialog = () => {
  const [code, setCode] = useState('')
  const navigate = useNavigate()
  const clean = code.replace(/\s/g, '').toUpperCase()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <QrCode />
          Código do tutor
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (clean.length === 10)
              navigate({ to: '/convite/$code', params: { code: clean } })
          }}
        >
          <DialogHeader>
            <DialogTitle>Código do tutor</DialogTitle>
            <DialogDescription>
              O tutor gera o código na conta dele. Com o código, você ganha
              acesso ao pet e vê o histórico de todos os veterinários.
            </DialogDescription>
          </DialogHeader>
          <FormField
            label="Código"
            htmlFor="invite-code"
            hint="10 letras e números."
          >
            <Input
              id="invite-code"
              autoFocus
              autoComplete="off"
              placeholder="K7MXQ 2PA9R"
              className="font-mono tracking-widest uppercase"
              value={code}
              maxLength={11}
              onChange={(event) => setCode(event.target.value)}
            />
          </FormField>
          <DialogFooter>
            <Button type="submit" disabled={clean.length !== 10}>
              Continuar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
