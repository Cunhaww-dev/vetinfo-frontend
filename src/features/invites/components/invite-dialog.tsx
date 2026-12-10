import { Check, Copy, Loader2, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDateTime } from '@/lib/format'
import type { CreatedInvite } from '@/types/models'
import { formatInviteCode, inviteLink } from '../pending-invite'
import { InviteQr } from './invite-qr'

interface InviteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  // A mensagem do WhatsApp. O link vai no fim.
  message: string
  invite: CreatedInvite | undefined
  isPending: boolean
  error: Error | null
  onCreate: () => void
}

// O convite pronto para mostrar: QR code, código para digitar, link e WhatsApp.
// Serve para os 2 lados: o vet convidando o tutor, e o tutor dando acesso ao vet.
export const InviteDialog = ({
  open,
  onOpenChange,
  title,
  description,
  message,
  invite,
  isPending,
  error,
  onCreate,
}: InviteDialogProps) => {
  const [copied, setCopied] = useState(false)
  const link = invite ? inviteLink(invite.code) : ''

  const copy = async () => {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    toast.success('Link copiado')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {isPending && (
          <div className="flex justify-center py-16">
            <Loader2 className="text-brand-500 size-8 animate-spin" />
          </div>
        )}

        {error && (
          <p
            className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
            role="alert"
          >
            {error.message}
          </p>
        )}

        {invite && !isPending && (
          <div className="flex flex-col gap-4">
            <InviteQr link={link} />
            <div className="text-center">
              <p className="text-muted-foreground text-xs">
                Ou digite o código
              </p>
              <p className="font-mono text-2xl font-bold tracking-widest">
                {formatInviteCode(invite.code)}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Vale até {formatDateTime(invite.expiresAt)}, uma vez só.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={copy}>
                {copied ? <Check /> : <Copy />}
                Copiar link
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${message} ${link}`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              </Button>
            </div>
            <Button variant="ghost" size="sm" onClick={onCreate}>
              <RefreshCw />
              Gerar outro código
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
