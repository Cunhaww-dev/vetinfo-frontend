import type { ComponentProps } from 'react'
import type { SoapField } from '../soap'

// As linhas da folha: uma a cada 32px, a mesma altura da linha do texto.
// Cinza bem claro, para lembrar papel sem brigar com o texto.
// A linha vertical à esquerda é a margem do caderno.
const sheetStyle = {
  backgroundImage: [
    'linear-gradient(to right, transparent 39px, var(--color-brand-200) 39px, var(--color-brand-200) 41px, transparent 41px)',
    'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, color-mix(in oklab, var(--color-border) 55%, transparent) 31px, color-mix(in oklab, var(--color-border) 55%, transparent) 32px)',
  ].join(', '),
  // As linhas descem junto com o respiro do topo (pt-4), para o texto
  // continuar em cima delas
  backgroundPosition: '0 0, 0 16px',
  backgroundAttachment: 'local',
}

interface SoapSheetProps extends Omit<ComponentProps<'textarea'>, 'id'> {
  id: string
  field: SoapField
  // "Etapa 1 de 4". Sem ele, a folha não mostra o número
  stepLabel?: string
  // Altura mínima: a etapa sozinha usa a folha grande
  minHeight?: number
}

// Uma parte do SOAP numa folha de anamnese: a letra grande, a pergunta
// da etapa e o campo com linhas de caderno, que cresce com o texto.
export const SoapSheet = ({
  id,
  field,
  stepLabel,
  minHeight = 320,
  ...props
}: SoapSheetProps) => (
  <section className="bg-card shadow-card overflow-hidden rounded-2xl">
    <header className="flex items-center gap-4 border-b px-5 py-4 md:px-6">
      <span
        aria-hidden="true"
        className="bg-brand-100 text-brand-600 flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl font-extrabold"
      >
        {field.letter}
      </span>
      <div className="min-w-0">
        {stepLabel && (
          <p className="text-muted-foreground text-xs font-semibold">
            {stepLabel}
          </p>
        )}
        <h2 className="text-lg leading-tight font-bold">{field.label}</h2>
        <p className="text-muted-foreground text-[13px]">{field.question}</p>
      </div>
    </header>

    <label htmlFor={id} className="sr-only">
      {field.label}
    </label>
    <textarea
      id={id}
      placeholder={field.placeholder}
      spellCheck
      className="placeholder:text-muted-foreground/70 block [field-sizing:content] w-full resize-none bg-transparent pt-4 pr-5 pb-6 pl-14 text-[15px] leading-8 outline-none md:pr-8"
      style={{ ...sheetStyle, minHeight }}
      {...props}
    />
  </section>
)
