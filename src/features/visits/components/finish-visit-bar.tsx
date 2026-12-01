import { CircleCheckBig, Loader2, Lock } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useVisitAttachments } from '@/features/attachments/hooks'
import { useVisitMedications } from '@/features/medications/hooks'
import { useVisitVaccines } from '@/features/vaccines/hooks'
import type { Visit } from '@/types/models'
import { useFinishVisit } from '../hooks'
import { SOAP_FIELDS } from '../soap'

const count = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`

// O último passo do atendimento: fica preso no fim da tela, sempre à vista.
// Antes de finalizar, o vet vê o resumo e confirma. Finalizado não muda mais.
export const FinishVisitBar = ({ visit }: { visit: Visit }) => {
  const [open, setOpen] = useState(false)
  const finish = useFinishVisit(visit.id)
  const isVaccination = visit.type === 'vaccination'
  const medications = useVisitMedications(visit.id).length
  const vaccines = useVisitVaccines(visit.id).length
  const attachments = useVisitAttachments(visit.id).length

  const soapDone = SOAP_FIELDS.filter(({ name }) => visit.soap[name]).length

  const summary = [
    !isVaccination && `SOAP ${soapDone} de ${SOAP_FIELDS.length}`,
    !isVaccination && count(medications, 'medicação', 'medicações'),
    count(vaccines, 'vacina', 'vacinas'),
    count(attachments, 'anexo', 'anexos'),
  ]
    .filter(Boolean)
    .join(' · ')

  const confirm = () =>
    finish.mutate(undefined, {
      onSuccess: () => {
        setOpen(false)
        toast.success('Atendimento finalizado')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      },
    })

  return (
    <>
      <div className="bg-card/95 border-brand-200 shadow-popover animate-rise sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 rounded-2xl border p-4 backdrop-blur md:bottom-6 md:px-6 print:hidden">
        <div className="min-w-0 flex-1 basis-52">
          <p className="font-bold">Terminou tudo?</p>
          <p className="text-muted-foreground text-[13px]">{summary}</p>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto"
          onClick={() => setOpen(true)}
        >
          <CircleCheckBig />
          Finalizar atendimento
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) finish.reset()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="bg-brand-100 text-brand-600 mb-1 flex size-11 items-center justify-center rounded-xl">
              <Lock className="size-5" />
            </div>
            <DialogTitle className="text-lg font-bold">
              Finalizar o atendimento?
            </DialogTitle>
            <DialogDescription>
              Depois de finalizado, ele fica fechado:{' '}
              {isVaccination
                ? 'não dá para registrar outra vacina nem editar os sinais vitais.'
                : 'não dá para editar o SOAP, prescrever ou registrar vacinas.'}
            </DialogDescription>
          </DialogHeader>
          <p className="bg-muted rounded-lg px-3.5 py-2.5 text-[13px] font-semibold">
            {summary}
          </p>
          {finish.error && (
            <p
              className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
              role="alert"
            >
              {finish.error.message}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Ainda não
            </Button>
            <Button disabled={finish.isPending} onClick={confirm}>
              {finish.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <CircleCheckBig />
              )}
              Finalizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
