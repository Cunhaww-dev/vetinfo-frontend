import type { UseFormRegisterReturn } from 'react-hook-form'

interface ChoiceGroupProps {
  id: string
  label: string
  options: { value: string; label: string }[]
  field: UseFormRegisterReturn
  invalid?: boolean
}

// Rádios nativos com cara de botão. Para 2 ou 3 opções, é mais rápido
// que abrir um select. O teclado funciona igual a um rádio comum (setas).
export const ChoiceGroup = ({
  id,
  label,
  options,
  field,
  invalid,
}: ChoiceGroupProps) => (
  <div
    role="radiogroup"
    aria-label={label}
    aria-invalid={invalid}
    className="grid auto-cols-fr grid-flow-col gap-2"
  >
    {options.map((option, index) => (
      <label
        key={option.value}
        className="border-input text-muted-foreground has-checked:border-brand-500 has-checked:bg-brand-100 has-checked:text-brand-600 has-focus-visible:ring-ring/50 data-invalid:border-error flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-semibold transition-colors has-focus-visible:ring-3"
        data-invalid={invalid || undefined}
      >
        <input
          // O primeiro rádio recebe o id para o <label> do FormField apontar
          id={index === 0 ? id : undefined}
          type="radio"
          value={option.value}
          className="sr-only"
          {...field}
        />
        {option.label}
      </label>
    ))}
  </div>
)
