// A API devolve um `code` estável e uma mensagem em inglês.
// O front mostra a mensagem em português pelo `code`.
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha incorretos.',
  UNAUTHORIZED: 'Sua sessão expirou. Entre de novo.',
  EMAIL_ALREADY_IN_USE: 'Este e-mail já está cadastrado.',
  CRMV_REQUIRED_FOR_PROFESSIONAL:
    'Informe o CRMV para se cadastrar como veterinário.',
  INVALID_CRMV_FORMAT:
    'CRMV inválido. Use a UF e o número, por exemplo SP12345.',
  CRMV_ALREADY_ACTIVATED: 'Seu CRMV já está ativo.',
  USER_NOT_FOUND: 'Usuário não encontrado.',
  SPECIES_NOT_FOUND: 'Espécie não encontrada.',
  BREED_NOT_FOUND: 'Raça não encontrada.',
  GUARDIAN_NOT_FOUND: 'Tutor não encontrado.',
  INVALID_ADDRESS:
    'Endereço inválido. Confira a UF (2 letras) e o CEP (8 números).',
  PATIENT_NOT_FOUND: 'Paciente não encontrado.',
  INVALID_CPF: 'CPF inválido. Confira os números.',
  CPF_ALREADY_IN_USE: 'Já existe um tutor com este CPF.',
  INVALID_BIRTH_DATE: 'A data de nascimento não pode estar no futuro.',
  VISIT_NOT_FOUND: 'Atendimento não encontrado.',
  INVALID_VISIT_DATE: 'A data do atendimento não pode estar no futuro.',
  INVALID_VITAL_SIGNS:
    'Algum sinal vital está fora da faixa. Confira os valores.',
  VALIDATION_ERROR: 'Confira os campos do formulário.',
}

export const errorMessage = (code: string) =>
  MESSAGES[code] ?? 'Algo deu errado. Tente de novo.'
