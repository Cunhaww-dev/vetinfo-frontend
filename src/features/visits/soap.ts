import type { Soap } from '@/types/models'

// A ordem é a do método SOAP: o que contam, o que se vê, o que se conclui
// e o que se faz. A letra aparece no form e no detalhe.
export interface SoapField {
  name: keyof Soap
  letter: string
  label: string
  placeholder: string
  // A pergunta que a etapa responde, no topo da folha
  question: string
}

export const SOAP_FIELDS: SoapField[] = [
  {
    name: 'subjective',
    question: 'O que o tutor conta? Queixa, histórico, quando começou.',
    letter: 'S',
    label: 'Subjetivo',
    placeholder: 'Queixa principal e o que o tutor conta',
  },
  {
    name: 'objective',
    question: 'O que você examinou e mediu? Achados do exame físico.',
    letter: 'O',
    label: 'Objetivo',
    placeholder: 'Achados do exame físico',
  },
  {
    name: 'assessment',
    question: 'O que você conclui? Diagnóstico ou suspeitas.',
    letter: 'A',
    label: 'Avaliação',
    placeholder: 'Diagnóstico ou suspeitas',
  },
  {
    name: 'plan',
    question: 'O que vai ser feito? Tratamento, exames e retorno.',
    letter: 'P',
    label: 'Plano',
    placeholder: 'Tratamento, exames e retorno',
  },
]

// A primeira parte vazia: é onde o vet continua o atendimento.
// Tudo preenchido: volta para a última (o plano).
export const firstEmptyStep = (soap: Soap) =>
  SOAP_FIELDS.find(({ name }) => !soap[name])?.name ?? 'plan'
