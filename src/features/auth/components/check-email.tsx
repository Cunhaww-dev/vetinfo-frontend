import { Link } from '@tanstack/react-router'
import { Loader2, MailCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSendVerificationEmail } from '../hooks'

const WAIT_SECONDS = 60

interface CheckEmailProps {
  email: string
  // A tela para voltar depois de confirmar (ex.: o convite do tutor)
  next?: string
}

// Depois do cadastro: o link foi para o e-mail. A pessoa pode pedir outro,
// com 1 minuto de espera entre os pedidos.
export const CheckEmail = ({ email, next }: CheckEmailProps) => {
  const resend = useSendVerificationEmail()
  const [wait, setWait] = useState(WAIT_SECONDS)

  useEffect(() => {
    if (wait === 0) return
    const timer = setTimeout(() => setWait((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const send = () =>
    resend.mutate(
      { email, returnTo: next },
      { onSuccess: () => setWait(WAIT_SECONDS) },
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-brand-50 border-brand-200 flex items-start gap-3 rounded-xl border p-4">
        <span className="bg-brand-100 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-lg">
          <MailCheck className="size-5" />
        </span>
        <div className="text-sm">
          <p className="font-bold">Mandamos um link para</p>
          <p className="text-brand-700 font-semibold break-all">{email}</p>
          <p className="text-muted-foreground mt-1 text-[13px]">
            Abra o e-mail e clique em "Confirmar e-mail". O link vale 1 hora. Se
            não aparecer, olhe a pasta de spam.
          </p>
        </div>
      </div>

      {resend.isSuccess && wait > 0 && (
        <p className="bg-success-light text-success-dark rounded-lg px-3.5 py-2.5 text-[13px]">
          Mandamos outro link.
        </p>
      )}
      {resend.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {resend.error.message}
        </p>
      )}

      <Button
        variant="outline"
        onClick={send}
        disabled={wait > 0 || resend.isPending}
      >
        {resend.isPending && <Loader2 className="animate-spin" />}
        {wait > 0 ? `Mandar de novo em ${wait}s` : 'Mandar de novo'}
      </Button>

      <p className="text-muted-foreground text-center text-[13px]">
        Já confirmou?{' '}
        <Link
          to="/login"
          className="text-brand-600 font-semibold hover:underline"
        >
          Entre aqui
        </Link>
      </p>
    </div>
  )
}

// O link venceu ou já foi usado: a pessoa digita o e-mail e pede outro
export const ResendVerificationForm = ({ next }: { next?: string }) => {
  const resend = useSendVerificationEmail()
  const [email, setEmail] = useState('')

  if (resend.isSuccess) return <CheckEmail email={email} next={next} />

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (email.includes('@'))
          resend.mutate({ email: email.trim(), returnTo: next })
      }}
    >
      <FormField label="E-mail" htmlFor="resend-email">
        <Input
          id="resend-email"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </FormField>
      {resend.error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {resend.error.message}
        </p>
      )}
      <Button type="submit" size="lg" disabled={resend.isPending}>
        {resend.isPending && <Loader2 className="animate-spin" />}
        Mandar outro link
      </Button>
    </form>
  )
}
