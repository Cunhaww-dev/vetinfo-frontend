import { Link } from '@tanstack/react-router'
import {
  Ban,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Loader2,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDate, formatDateTime } from '@/lib/format'
import type { Patient } from '@/types/models'
import { useRevokeShare, useShare } from '../hooks'
import { ShareQrCode } from './share-qr-code'
import {
  formatCode,
  shareLink,
  STATUS_LABELS,
  STATUS_TONES,
  usesText,
} from '../labels'

// "Mozilla/5.0 (iPhone; ...) Safari" vira "iPhone · Safari". Só para a pessoa
// reconhecer o aparelho na lista. Não é uma detecção completa.
const deviceName = (userAgent: string | null) => {
  if (!userAgent) return 'Aparelho desconhecido'
  const device = /iPhone|iPad|Android|Windows|Macintosh|Linux/.exec(
    userAgent,
  )?.[0]
  const browser = /Edg|Firefox|Chrome|Safari/.exec(userAgent)?.[0]
  return (
    [
      device === 'Macintosh' ? 'Mac' : device,
      browser === 'Edg' ? 'Edge' : browser,
    ]
      .filter(Boolean)
      .join(' · ') || 'Aparelho desconhecido'
  )
}

interface ShareDetailsProps {
  shareId: string
  patients: Patient[]
}

export const ShareDetails = ({ shareId, patients }: ShareDetailsProps) => {
  const share = useShare(shareId)
  const [copied, setCopied] = useState<'code' | 'link'>()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const link = shareLink(share.code)
  const usable = share.status === 'active'
  const sharePatients = patients.filter(({ id }) =>
    share.patientIds.includes(id),
  )

  const copy = async (what: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(what === 'code' ? share.code : link)
      setCopied(what)
      setTimeout(() => setCopied(undefined), 2000)
    } catch {
      toast.error('Não deu para copiar. Selecione e copie à mão.')
    }
  }

  const whatsappText = encodeURIComponent(
    `Olá! Este é o acesso ao prontuário no VetInfo: ${link}\nCódigo: ${formatCode(share.code)}. Vale até ${formatDate(share.expiresAt)}.`,
  )

  return (
    <div className="flex flex-col gap-5">
      <section className="from-brand-500 to-brand-600 relative flex flex-wrap items-center gap-6 overflow-hidden rounded-3xl bg-linear-135 p-6 text-white md:p-8">
        <div className="absolute -top-20 -right-20 size-64 rounded-full bg-white/8" />
        {/* No celular, o texto ocupa a linha toda e o QR Code desce para baixo */}
        <div className="relative w-full min-w-0 sm:w-auto sm:flex-1">
          <div className="relative flex flex-wrap items-center gap-2 text-sm text-white/85">
            {share.type === 'guardian' ? (
              <UserRound className="size-4" />
            ) : (
              <GraduationCap className="size-4" />
            )}
            {share.type === 'guardian'
              ? 'Código do tutor'
              : 'Código para estudo'}
            {share.recipientName && ` · ${share.recipientName}`}
            <span
              className={`ml-1 rounded-md px-2 py-0.5 text-xs font-semibold ${STATUS_TONES[share.status]}`}
            >
              {STATUS_LABELS[share.status]}
            </span>
          </div>
          <p
            className={`relative mt-3 font-mono text-[32px] font-extrabold tracking-[0.12em] whitespace-nowrap sm:text-4xl md:text-5xl ${usable ? '' : 'line-through opacity-60'}`}
            aria-label={`Código ${share.code.split('').join(' ')}`}
          >
            {formatCode(share.code)}
          </p>
          <p className="relative mt-2 text-sm text-white/85">
            {usable
              ? `Vale até ${formatDateTime(share.expiresAt)} · ${usesText(share)}`
              : `${STATUS_LABELS[share.status]} · ${usesText(share)}`}
          </p>

          {usable && (
            <div className="relative mt-6 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                className="text-brand-600 bg-white hover:bg-white/90"
                onClick={() => copy('link')}
              >
                {copied === 'link' ? <Check /> : <Copy />}
                {copied === 'link' ? 'Link copiado' : 'Copiar link'}
              </Button>
              <Button
                variant="ghost"
                className="text-white hover:bg-white/15 hover:text-white"
                onClick={() => copy('code')}
              >
                {copied === 'code' ? <Check /> : <Copy />}
                {copied === 'code' ? 'Código copiado' : 'Copiar código'}
              </Button>
              <Button
                variant="ghost"
                className="text-white hover:bg-white/15 hover:text-white"
                asChild
              >
                <a
                  href={`https://wa.me/?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon />
                  Enviar no WhatsApp
                </a>
              </Button>
            </div>
          )}
        </div>
        {usable && (
          <div className="relative mx-auto sm:mx-0">
            <ShareQrCode link={link} code={share.code} />
          </div>
        )}
      </section>

      <div className="grid gap-5 md:grid-cols-[1fr_1.4fr]">
        <section className="bg-card shadow-card flex flex-col gap-4 rounded-2xl p-5 md:p-6">
          <h2 className="text-base font-bold">Pacientes</h2>
          <ul className="flex flex-col gap-2">
            {sharePatients.map((patient) => (
              <li key={patient.id}>
                <Link
                  to="/patients/$patientId"
                  params={{ patientId: patient.id }}
                  className="text-brand-600 font-semibold hover:underline"
                >
                  {patient.name}
                </Link>
                <span className="text-muted-foreground text-sm">
                  {' · '}
                  {patient.species.name}, {patient.breed.name}
                </span>
              </li>
            ))}
          </ul>
          {share.type === 'third_party' && (
            <p className="text-muted-foreground text-xs">
              Se o tutor revogar o consentimento, o paciente sai do código na
              hora.
            </p>
          )}
          <div className="mt-auto flex flex-col gap-2 border-t pt-4">
            <p className="text-muted-foreground text-xs">
              Criado em {formatDateTime(share.createdAt)}
              {share.revokedAt &&
                ` · revogado em ${formatDateTime(share.revokedAt)}`}
            </p>
            {usable && (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className="text-brand-600 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              >
                <ExternalLink className="size-4" />
                Ver como o tutor vê (conta 1 acesso)
              </a>
            )}
            {share.status !== 'revoked' && (
              <Button
                variant="destructive"
                className="w-fit"
                onClick={() => setConfirmOpen(true)}
              >
                <Ban />
                Revogar código
              </Button>
            )}
          </div>
        </section>

        <section className="bg-card shadow-card rounded-2xl">
          <h2 className="px-5 pt-5 text-base font-bold md:px-6 md:pt-6">
            Acessos
            {share.uses.length > 0 && (
              <span className="text-muted-foreground ml-2 font-semibold">
                {share.uses.length}
              </span>
            )}
          </h2>
          {share.uses.length === 0 ? (
            <p className="text-muted-foreground px-5 py-5 text-sm md:px-6">
              Ninguém abriu o código ainda.
            </p>
          ) : (
            <ul className="mt-2 divide-y">
              {share.uses.map((use) => (
                <li
                  key={use.usedAt}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5 px-5 py-3 text-sm md:px-6"
                >
                  <span className="font-semibold">
                    {formatDateTime(use.usedAt)}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {deviceName(use.userAgent)}
                    {use.ipAddress && ` · IP ${use.ipAddress}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <RevokeShareDialog
        shareId={share.id}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
      />
    </div>
  )
}

interface RevokeShareDialogProps {
  shareId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const RevokeShareDialog = ({
  shareId,
  open,
  onOpenChange,
}: RevokeShareDialogProps) => {
  const revoke = useRevokeShare()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="bg-error-light text-error mb-1 flex size-11 items-center justify-center rounded-xl">
            <Ban className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold">
            Revogar o código?
          </DialogTitle>
          <DialogDescription>
            O link para de funcionar na hora, para todo mundo. Não tem volta:
            para compartilhar de novo, gere outro código.
          </DialogDescription>
        </DialogHeader>
        {revoke.error && (
          <p
            className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
            role="alert"
          >
            {revoke.error.message}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            disabled={revoke.isPending}
            onClick={() =>
              revoke.mutate(shareId, {
                onSuccess: () => {
                  toast.success('Código revogado')
                  onOpenChange(false)
                },
              })
            }
          >
            {revoke.isPending && <Loader2 className="animate-spin" />}
            Revogar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
