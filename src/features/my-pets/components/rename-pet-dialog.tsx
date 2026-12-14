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
import { useRenameMyPet } from '../hooks'

interface RenamePetDialogProps {
  petId: string
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

// O tutor só muda o nome. Os outros dados são do veterinário.
export const RenamePetDialog = ({
  petId,
  name,
  open,
  onOpenChange,
}: RenamePetDialogProps) => {
  const [value, setValue] = useState(name)
  const rename = useRenameMyPet(petId)
  const trimmed = value.trim()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!trimmed) return
            rename.mutate(trimmed, {
              onSuccess: () => {
                toast.success('Nome salvo')
                onOpenChange(false)
              },
            })
          }}
          className="flex flex-col gap-4"
        >
          <DialogHeader>
            <DialogTitle>Mudar o nome</DialogTitle>
            <DialogDescription>
              Os outros dados (raça, nascimento, microchip) o veterinário muda.
              A mudança fica no histórico do pet.
            </DialogDescription>
          </DialogHeader>
          <FormField label="Nome" htmlFor="pet-name" required>
            <Input
              id="pet-name"
              value={value}
              maxLength={60}
              autoFocus
              onChange={(event) => setValue(event.target.value)}
            />
          </FormField>
          {rename.error && (
            <p className="text-error text-[13px]" role="alert">
              {rename.error.message}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!trimmed || rename.isPending}>
              {rename.isPending && <Loader2 className="animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
