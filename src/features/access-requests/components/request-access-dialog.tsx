import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useRequestAccess } from '../hooks'

interface RequestAccessDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// O vet pede para ver os pets de um tutor que já usa o VetInfo
export const RequestAccessDialog = ({
  open,
  onOpenChange,
}: RequestAccessDialogProps) => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const request = useRequestAccess()

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setEmail('')
      setMessage('')
      request.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            request.mutate(
              { email: email.trim(), message: message.trim() },
              {
                onSuccess: () => {
                  toast.success('Pedido enviado')
                  close(false)
                },
              },
            )
          }}
          className="flex flex-col gap-4"
        >
          <DialogHeader>
            <DialogTitle>Pedir acesso aos pets de um tutor</DialogTitle>
            <DialogDescription>
              O tutor recebe um e-mail e escolhe quais pets você pode ver. Se
              ele ainda não tem conta, vê o pedido quando criar a conta com este
              e-mail.
            </DialogDescription>
          </DialogHeader>
          <FormField label="E-mail do tutor" htmlFor="request-email" required>
            <Input
              id="request-email"
              type="email"
              value={email}
              maxLength={200}
              autoFocus
              placeholder="tutor@email.com"
              onChange={(event) => setEmail(event.target.value)}
            />
          </FormField>
          <FormField label="Mensagem" htmlFor="request-message">
            <Textarea
              id="request-message"
              value={message}
              maxLength={500}
              rows={3}
              placeholder="Ex.: Atendi a Mel ontem e quero ver as vacinas dela."
              onChange={(event) => setMessage(event.target.value)}
            />
          </FormField>
          {request.error && (
            <p className="text-error text-[13px]" role="alert">
              {request.error.message}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => close(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!email.trim() || request.isPending}>
              {request.isPending && <Loader2 className="animate-spin" />}
              Enviar pedido
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
