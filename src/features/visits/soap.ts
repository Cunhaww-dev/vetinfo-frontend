import type { Soap } from '@/types/models'

// A ordem é a do método SOAP: o que contam, o que se vê, o que se conclui
// e o que se faz. A letra aparece no form e no detalhe.
export const SOAP_FIELDS: {
  name: keyof Soap
  letter: string
  label: string
  placeholder: string
}[] = [
  {
    name: 'subjective',
    letter: 'S',
    label: 'Subjetivo',
    placeholder: 'Queixa principal e o que o tutor conta',
  },
  {
    name: 'objective',
    letter: 'O',
    label: 'Objetivo',
    placeholder: 'Achados do exame físico',
  },
  {
    name: 'assessment',
    letter: 'A',
    label: 'Avaliação',
    placeholder: 'Diagnóstico ou suspeitas',
  },
  {
    name: 'plan',
    letter: 'P',
    label: 'Plano',
    placeholder: 'Tratamento, exames e retorno',
  },
]
