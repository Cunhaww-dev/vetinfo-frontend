import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import {
  FileSignature,
  Loader2,
  ShieldCheck,
  ShieldOff,
  ShieldQuestion,
} from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { DatePicker } from '@/components/date-picker'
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
import { emptyToNull, formatDate, todayIso } from '@/lib/format'
import type { Guardian, GuardianConsent } from '@/types/models'
import { useConsents, useCreateConsent, useRevokeConsent } from '../hooks'

// A versão do termo que o VetInfo usa hoje. Muda quando o texto mudar.
const CURRENT_TERM_VERSION = '1'

interface PatientConsentProps {
  patientId: string
  patientName: string
  // O tutor atual. Sem ele, não tem consentimento (paciente de ONG, resgate).
  guardian?: Guardian
  // Todos os tutores, para dar nome aos consentimentos antigos
  guardians: Guardian[]
}

// O consentimento autoriza o paciente nos códigos de estudo (terceiros).
// O código do próprio tutor não precisa dele.
export const PatientConsent = ({
  patientId,
  patientName,
  guardian,
  guardians,
}: PatientConsentProps) => {
  const consents = useConsents(patientId)
  const [formOpen, setFormOpen] = useState(false)
  const [revoking, setRevoking] = useState<GuardianConsent>()
  // Só vale o consentimento ativo do tutor atual
  const current = consents.find(
    (consent) => consent.active && consent.guardianId === guardian?.id,
  )
  const history = consents.filter((consent) => consent !== current)
  const guardianName = (guardianId: string) =>
    guardians.find(({ id }) => id === guardianId)?.name ?? 'Tutor anterior'

  return (
    <div className="flex flex-col gap-5">
      <section className="bg-card shadow-card flex flex-wrap items-start gap-4 rounded-2xl p-5 md:p-6">
        {current ? (
          <div className="bg-success-light text-success-dark flex size-12 shrink-0 items-center justify-center rounded-xl">
            <ShieldCheck className="size-6" />
          </div>
        ) : (
          <div className="bg-muted text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
            <ShieldQuestion className="size-6" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold">
            {current ? 'Autorizado para estudo' : 'Sem autorização para estudo'}
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {!guardian &&
              `${patientName} não tem tutor. Escolha o tutor antes de pedir a autorização.`}
            {guardian &&
              current &&
              `${guardian.name} aceitou o termo (versão ${current.termVersion}) em ${formatDate(current.acceptedAt)}. ${patientName} pode entrar nos códigos de estudo.`}
            {guardian &&
              !current &&
              `Para compartilhar ${patientName} com estudantes ou outros profissionais, ${guardian.name} precisa aceitar o termo. O código do próprio tutor não precisa disso.`}
          </p>
          {current?.notes && (
            <p className="text-muted-foreground mt-2 text-sm whitespace-pre-wrap">
              {current.notes}
            </p>
          )}
        </div>
        {!guardian && (
          <Button variant="outline" asChild>
            <Link to="/patients/$patientId/edit" params={{ patientId }}>
              Escolher tutor
            </Link>
          </Button>
        )}
        {guardian && current && (
          <Button variant="destructive" onClick={() => setRevoking(current)}>
            <ShieldOff />
            Revogar
          </Button>
        )}
        {guardian && !current && (
          <Button onClick={() => setFormOpen(true)}>
            <FileSignature />
            Registrar consentimento
          </Button>
        )}
      </section>

      {history.length > 0 && (
        <section className="bg-card shadow-card rounded-2xl">
          <h2 className="px-5 pt-5 text-base font-bold md:px-6 md:pt-6">
            Histórico
          </h2>
          <ul className="mt-2 divide-y">
            {history.map((consent) => (
              <li
                key={consent.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 text-sm md:px-6"
              >
                <span className="font-semibold">
                  {guardianName(consent.guardianId)}
                </span>
                <span className="text-muted-foreground">
                  Aceite em {formatDate(consent.acceptedAt)}, termo versão{' '}
                  {consent.termVersion}
                </span>
                <span className="bg-muted text-muted-foreground ml-auto rounded-md px-2 py-0.5 text-xs font-semibold">
                  {consent.revokedAt
                    ? `Revogado em ${formatDate(consent.revokedAt)}`
                    : 'Tutor anterior'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {guardian && (
        <ConsentFormDialog
          patientId={patientId}
          guardianName={guardian.name}
          open={formOpen}
          onOpenChange={setFormOpen}
        />
      )}
      <RevokeDialog
        consent={revoking}
        patientName={patientName}
        onClose={() => setRevoking(undefined)}
      />
    </div>
  )
}

const consentSchema = z.object({
  termVersion: z.string().trim().min(1, 'Informe a versão do termo.'),
  acceptedAt: z
    .string()
    .min(1, 'Informe a data do aceite.')
    .refine((value) => value <= todayIso(), 'A data não pode estar no futuro.'),
  notes: z.string(),
})

type ConsentValues = z.infer<typeof consentSchema>

// Hoje vira "agora". Outro dia vira meio-dia, para o fuso não mudar a data.
const toAcceptedAt = (date: string) =>
  date === todayIso()
    ? new Date().toISOString()
    : new Date(`${date}T12:00:00`).toISOString()

interface ConsentFormDialogProps {
  patientId: string
  guardianName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ConsentFormDialog = ({
  patientId,
  guardianName,
  open,
  onOpenChange,
}: ConsentFormDialogProps) => {
  const createConsent = useCreateConsent(patientId)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConsentValues>({
    resolver: zodResolver(consentSchema),
    defaultValues: {
      termVersion: CURRENT_TERM_VERSION,
      acceptedAt: todayIso(),
      notes: '',
    },
  })

  const changeOpen = (next: boolean) => {
    onOpenChange(next)
    if (next) return
    reset()
    createConsent.reset()
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-md">
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={handleSubmit((values) =>
            createConsent.mutate(
              {
                termVersion: values.termVersion.trim(),
                acceptedAt: toAcceptedAt(values.acceptedAt),
                notes: emptyToNull(values.notes),
              },
              {
                onSuccess: () => {
                  toast.success('Consentimento registrado')
                  changeOpen(false)
                },
              },
            ),
          )}
        >
          <DialogHeader>
            <div className="bg-success-light text-success-dark mb-1 flex size-11 items-center justify-center rounded-xl">
              <FileSignature className="size-5" />
            </div>
            <DialogTitle className="text-lg font-bold">
              Registrar consentimento
            </DialogTitle>
            <DialogDescription>
              Confirme que {guardianName} leu e aceitou o termo de
              compartilhamento para estudo.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Versão do termo"
              htmlFor="consent-term"
              required
              error={errors.termVersion?.message}
            >
              <Input
                id="consent-term"
                autoComplete="off"
                aria-invalid={!!errors.termVersion}
                {...register('termVersion')}
              />
            </FormField>
            <FormField
              label="Data do aceite"
              htmlFor="consent-date"
              required
              error={errors.acceptedAt?.message}
            >
              <Controller
                control={control}
                name="acceptedAt"
                render={({ field }) => (
                  <DatePicker
                    id="consent-date"
                    value={field.value}
                    onChange={field.onChange}
                    fromYear={2020}
                    invalid={!!errors.acceptedAt}
                  />
                )}
              />
            </FormField>
          </div>

          <FormField label="Observações" htmlFor="consent-notes">
            <Textarea
              id="consent-notes"
              placeholder="Termo assinado em papel, arquivado na clínica"
              className="min-h-20"
              {...register('notes')}
            />
          </FormField>

          {createConsent.error && (
            <p
              className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
              role="alert"
            >
              {createConsent.error.message}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => changeOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createConsent.isPending}>
              {createConsent.isPending && <Loader2 className="animate-spin" />}
              Registrar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface RevokeDialogProps {
  consent?: GuardianConsent
  patientName: string
  onClose: () => void
}

// Revogar não tem volta: o tutor precisa aceitar de novo
const RevokeDialog = ({ consent, patientName, onClose }: RevokeDialogProps) => {
  const revoke = useRevokeConsent()

  const changeOpen = (open: boolean) => {
    if (open) return
    onClose()
    revoke.reset()
  }

  return (
    <Dialog open={!!consent} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="bg-error-light text-error mb-1 flex size-11 items-center justify-center rounded-xl">
            <ShieldOff className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold">
            Revogar o consentimento?
          </DialogTitle>
          <DialogDescription>
            {patientName} sai na hora de todos os códigos de estudo. Para
            compartilhar de novo, o tutor precisa aceitar o termo outra vez.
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
          <Button variant="outline" onClick={() => changeOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            disabled={revoke.isPending}
            onClick={() =>
              consent &&
              revoke.mutate(consent.id, {
                onSuccess: () => {
                  toast.success('Consentimento revogado')
                  changeOpen(false)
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
