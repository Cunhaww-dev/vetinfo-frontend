// Etiqueta "Em andamento": o atendimento ainda não foi finalizado.
// Com contorno e um ponto, para não confundir com a etiqueta amarela de estudante.
export const OpenVisitBadge = () => (
  <span className="border-warning text-warning-dark inline-flex items-center gap-1 rounded-md border px-1.5 text-[11px] font-semibold">
    <span className="bg-warning size-1.5 rounded-full" aria-hidden="true" />
    Em andamento
  </span>
)
