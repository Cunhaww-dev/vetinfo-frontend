import {
  GraduationCap,
  HeartHandshake,
  Loader2,
  Stethoscope,
} from 'lucide-react'
import { getPendingInvite } from '@/features/invites/pending-invite'
import { useState } from 'react'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { maskCrmv } from '@/lib/masks'
import { cn } from '@/lib/utils'
import { CRMV_FORMAT_MESSAGE, isValidCrmv, normalizeCrmv } from '../crmv'
import { useConfirmUserType } from '../hooks'

const OPTIONS = [
  {
    value: 'professional',
    icon: Stethoscope,
    title: 'Sou médico-veterinário',
    text: 'Tenho CRMV e atendo pacientes.',
  },
  {
    value: 'student',
    icon: GraduationCap,
    title: 'Sou estudante',
    text: 'Ainda não tenho CRMV. Ative depois, na mesma conta.',
  },
  {
    value: 'guardian',
    icon: HeartHandshake,
    title: 'Sou tutor',
    text: 'Tenho pet. Vejo o histórico dele e escolho os veterinários.',
  },
] as const

type Choice = (typeof OPTIONS)[number]['value']

export const WelcomeForm = () => {
  // Veio do convite do vet: a conta já é de tutor, sem escolha
  const invite = getPendingInvite()
  const fromInvite = invite?.kind === 'owner'
  const [choice, setChoice] = useState<Choice | undefined>(
    fromInvite ? 'guardian' : undefined,
  )
  const [crmv, setCrmv] = useState('')
  const [touched, setTouched] = useState(false)
  const confirm = useConfirmUserType()

  const crmvError =
    choice === 'professional' && touched && !isValidCrmv(crmv)
      ? CRMV_FORMAT_MESSAGE
      : undefined

  const submit = () => {
    setTouched(true)
    if (!choice) return
    if (choice === 'professional') {
      if (!isValidCrmv(crmv)) return
      confirm.mutate({ crmv: normalizeCrmv(crmv) })
    } else if (choice === 'guardian')
      confirm.mutate({ crmv: null, guardian: true })
    else confirm.mutate({ crmv: null })
  }

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div role="radiogroup" aria-label="Tipo de conta" className="grid gap-3">
        {OPTIONS.filter(({ value }) => !fromInvite || value === 'guardian').map(
          ({ value, icon: Icon, title, text }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={choice === value}
              onClick={() => setChoice(value)}
              className={cn(
                'hover:border-brand-300 flex items-center gap-3.5 rounded-xl border-2 p-4 text-left transition-colors',
                choice === value && 'border-brand-500 bg-brand-50',
              )}
            >
              <span
                className={cn(
                  'bg-muted text-muted-foreground flex size-11 shrink-0 items-center justify-center rounded-xl',
                  choice === value && 'bg-brand-100 text-brand-600',
                )}
              >
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-bold">{title}</span>
                <span className="text-muted-foreground block text-[13px]">
                  {text}
                </span>
              </span>
            </button>
          ),
        )}
      </div>

      {choice === 'guardian' && (
        <p className="bg-brand-50 text-brand-700 rounded-lg px-3.5 py-2.5 text-[13px] font-semibold">
          Conta de tutor
          {fromInvite ? ` para cuidar do ${invite.petName}.` : '.'} Você não
          atende pacientes: vê o histórico dos seus pets.
        </p>
      )}

      {choice === 'professional' && (
        <FormField label="CRMV" htmlFor="crmv" required error={crmvError}>
          <Input
            id="crmv"
            placeholder="SP 12345"
            autoCapitalize="characters"
            autoFocus
            value={crmv}
            aria-invalid={!!crmvError}
            onChange={(event) => setCrmv(maskCrmv(event.target.value))}
          />
        </FormField>
      )}

      {touched && !choice && (
        <p className="text-error text-[13px]" role="alert">
          Escolha uma das opções.
        </p>
      )}

      {confirm.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {confirm.error.message}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-2"
        disabled={confirm.isPending}
      >
        {confirm.isPending && <Loader2 className="animate-spin" />}
        Começar a usar
      </Button>
    </form>
  )
}
