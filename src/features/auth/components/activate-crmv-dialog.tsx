import { zodResolver } from '@hookform/resolvers/zod'
import { BadgeCheck, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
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
import { CRMV_FORMAT_MESSAGE, isValidCrmv, normalizeCrmv } from '../crmv'
import { useActivateCrmv } from '../hooks'

const crmvSchema = z.object({
  crmv: z.string().refine(isValidCrmv, CRMV_FORMAT_MESSAGE),
})

type CrmvValues = z.infer<typeof crmvSchema>

// O estudante que se formou ativa o CRMV e vira veterinário.
// Não tem volta (regra do backend), por isso o aviso antes do botão.
export const ActivateCrmvDialog = () => {
  const [open, setOpen] = useState(false)
  const activateCrmv = useActivateCrmv()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CrmvValues>({
    resolver: zodResolver(crmvSchema),
    defaultValues: { crmv: '' },
  })

  // Fechar limpa o campo e o erro da última tentativa
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (next) return
    reset()
    activateCrmv.reset()
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-brand-600 text-[11px] font-semibold hover:underline"
        >
          Ativar CRMV
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={handleSubmit(({ crmv }) =>
            activateCrmv.mutate(normalizeCrmv(crmv), {
              onSuccess: () => {
                toast.success('CRMV ativado. Agora você é veterinário.')
                changeOpen(false)
              },
            }),
          )}
        >
          <DialogHeader>
            <div className="bg-brand-100 text-brand-600 mb-1 flex size-11 items-center justify-center rounded-xl">
              <BadgeCheck className="size-5" />
            </div>
            <DialogTitle className="text-lg font-bold">
              Ativar seu CRMV
            </DialogTitle>
            <DialogDescription>
              Se formou? Informe o CRMV e sua conta passa a ser de veterinário.
            </DialogDescription>
          </DialogHeader>

          <FormField
            label="CRMV"
            htmlFor="activate-crmv"
            error={errors.crmv?.message}
          >
            <Input
              id="activate-crmv"
              placeholder="SP12345"
              autoComplete="off"
              aria-invalid={!!errors.crmv}
              {...register('crmv')}
            />
          </FormField>

          <ul className="bg-warning-light text-warning-dark flex list-disc flex-col gap-1 rounded-lg py-3 pr-3.5 pl-7 text-[13px]">
            <li>
              Os atendimentos que você já fez continuam como de estudante.
            </li>
            <li>Os novos ficam como de veterinário.</li>
            <li>Não dá para voltar a ser estudante.</li>
          </ul>

          {activateCrmv.error && (
            <p
              className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
              role="alert"
            >
              {activateCrmv.error.message}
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
            <Button type="submit" disabled={activateCrmv.isPending}>
              {activateCrmv.isPending && <Loader2 className="animate-spin" />}
              Ativar CRMV
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
