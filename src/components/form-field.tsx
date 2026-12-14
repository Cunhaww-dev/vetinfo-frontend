import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Label } from '@/components/ui/label'

interface FormFieldProps {
  label: string
  htmlFor: string
  required?: boolean
  error?: string
  hint?: string
  // Um link ao lado do rótulo, como o "Esqueci minha senha"
  action?: ReactNode
  children: ReactNode
}

// Rótulo + campo + erro ou dica. Igual ao "Field" do Design System.
export const FormField = ({
  label,
  htmlFor,
  required,
  error,
  hint,
  action,
  children,
}: FormFieldProps) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-2">
      <Label htmlFor={htmlFor} className="text-[13px] font-semibold">
        {label}
        {required && <span className="text-error">*</span>}
      </Label>
      {action}
    </div>
    {children}
    {error ? (
      <p className="text-error flex items-center gap-1 text-xs" role="alert">
        <CircleAlert className="size-3.5" />
        {error}
      </p>
    ) : (
      hint && <p className="text-muted-foreground text-xs">{hint}</p>
    )}
  </div>
)
