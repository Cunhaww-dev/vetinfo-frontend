import { Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ConfirmDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  isPending: boolean
  error: Error | null
  onConfirm: () => void
  // O texto do botão vermelho. Padrão: "Apagar"
  confirmLabel?: string
}

// Confirmação antes de apagar. O back faz soft delete: o registro some do
// app, mas fica no banco. A pessoa não consegue desfazer pela tela.
export const ConfirmDeleteDialog = ({
  open,
  onOpenChange,
  title,
  description,
  isPending,
  error,
  onConfirm,
  confirmLabel = 'Apagar',
}: ConfirmDeleteDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <div className="bg-error-light text-error mb-1 flex size-11 items-center justify-center rounded-xl">
          <Trash2 className="size-5" />
        </div>
        <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {error.message}
        </p>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button variant="destructive" disabled={isPending} onClick={onConfirm}>
          {isPending && <Loader2 className="animate-spin" />}
          {confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
