// A API devolve um `code` estável e uma mensagem em inglês.
// O front mostra a mensagem em português pelo `code`.
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha incorretos.',
  // Do better-auth: confirmação de e-mail e troca de senha pelo link
  EMAIL_NOT_VERIFIED:
    'Confirme o seu e-mail antes de entrar. Mandamos um link novo para a sua caixa de entrada.',
  INVALID_TOKEN: 'Este link não vale mais. Peça um novo.',
  TOKEN_EXPIRED: 'Este link venceu. Peça um novo.',
  EMAIL_ALREADY_VERIFIED: 'Este e-mail já está confirmado. Entre com a senha.',
  UNAUTHORIZED: 'Sua sessão expirou. Entre de novo.',
  EMAIL_ALREADY_IN_USE: 'Este e-mail já está cadastrado.',
  CRMV_REQUIRED_FOR_PROFESSIONAL:
    'Informe o CRMV para se cadastrar como veterinário.',
  INVALID_CRMV_FORMAT:
    'CRMV inválido. Use a UF e até 6 números, por exemplo SP 12345.',
  CRMV_ALREADY_ACTIVATED: 'Seu CRMV já está ativo.',
  TYPE_ALREADY_CONFIRMED: 'Você já escolheu o tipo da conta.',
  PASSWORD_ALREADY_SET: 'Sua conta já tem senha. Use "Trocar a senha".',
  USER_NOT_FOUND: 'Usuário não encontrado.',
  INVALID_PROFILE: 'Confira o nome (3 letras ou mais) e a UF.',
  // Do better-auth, na troca de senha
  INVALID_PASSWORD: 'A senha atual está errada.',
  PASSWORD_TOO_SHORT: 'A senha nova precisa de pelo menos 8 caracteres.',
  SPECIES_NOT_FOUND: 'Espécie não encontrada.',
  BREED_NOT_FOUND: 'Raça não encontrada.',
  GUARDIAN_NOT_FOUND: 'Tutor não encontrado.',
  INVALID_ADDRESS:
    'Endereço inválido. Confira a UF (2 letras) e o CEP (8 números).',
  PATIENT_NOT_FOUND: 'Paciente não encontrado.',
  MICROCHIP_ALREADY_IN_USE: 'Já existe outro paciente com este microchip.',
  INVALID_CPF: 'CPF inválido. Confira os números.',
  INVALID_PHONE: 'Telefone inválido. Confira o DDD e o número.',
  CPF_ALREADY_IN_USE: 'Já existe um tutor com este CPF.',
  GUARDIAN_HAS_PATIENTS:
    'Este tutor ainda tem pacientes. Apague os pacientes ou troque o tutor deles antes.',
  INVALID_BIRTH_DATE: 'A data de nascimento não pode estar no futuro.',
  VISIT_NOT_FOUND: 'Atendimento não encontrado.',
  VISIT_FINISHED:
    'Este atendimento já foi finalizado e não pode mais ser alterado.',
  VACCINATION_VISIT_WITHOUT_VACCINE:
    'Adicione pelo menos 1 vacina antes de finalizar a vacinação.',
  INVALID_VISIT_DATE: 'A data do atendimento não pode estar no futuro.',
  VISIT_BEFORE_BIRTH:
    'A data do atendimento não pode ser antes do nascimento do paciente.',
  INVALID_VITAL_SIGNS:
    'Algum sinal vital está fora da faixa. Confira os valores.',
  MEDICATION_NOT_FOUND: 'Medicação não encontrada.',
  MEDICATION_NOT_CONTINUOUS:
    'Só dá para encerrar uma medicação de uso contínuo.',
  MEDICATION_ALREADY_STOPPED: 'O uso desta medicação já foi encerrado.',
  INVALID_STOP_DATE: 'A data precisa ser entre o início da medicação e hoje.',
  INVALID_MEDICATION_DATES:
    'O término da medicação não pode ser antes do início.',
  VACCINE_NOT_FOUND: 'Vacina não encontrada.',
  INVALID_VACCINE_DATES:
    'Confira as datas: a aplicação não pode ser no futuro nem antes do nascimento, e a próxima dose vem depois da aplicação.',
  ATTACHMENT_NOT_FOUND: 'Anexo não encontrado.',
  ATTACHMENT_TYPE_NOT_FOUND: 'Tipo de anexo não encontrado.',
  FILE_REQUIRED: 'Escolha um arquivo.',
  FILE_TOO_LARGE: 'O arquivo é grande demais.',
  INVALID_UPLOAD: 'Não deu para enviar o arquivo. Tente de novo.',
  UNSUPPORTED_FILE_TYPE: 'Envie um PDF ou uma imagem (JPEG, PNG ou WEBP).',
  INVALID_PHOTO_TYPE: 'A foto precisa ser uma imagem JPEG, PNG ou WEBP.',
  PHOTO_NOT_FOUND: 'Não há foto aqui.',
  CONSENT_NOT_FOUND: 'Consentimento não encontrado.',
  CONSENT_ALREADY_ACTIVE: 'O tutor já autorizou este paciente.',
  CONSENT_ALREADY_REVOKED: 'Este consentimento já foi revogado.',
  INVALID_CONSENT_DATE: 'A data do aceite não pode estar no futuro.',
  PATIENT_WITHOUT_GUARDIAN:
    'O paciente não tem tutor. Escolha o tutor antes de registrar o consentimento.',
  SHARE_NOT_FOUND: 'Código não encontrado. Confira as letras e os números.',
  SHARE_NOT_AVAILABLE:
    'Este código não vale mais. Peça um novo ao veterinário.',
  SHARE_ALREADY_REVOKED: 'Este código já foi revogado.',
  CONSENT_REQUIRED:
    'Algum paciente não tem o consentimento do tutor para estudo. Registre na aba "Consentimento" da ficha.',
  PATIENT_NOT_FROM_GUARDIAN: 'Algum paciente não é deste tutor.',
  INVALID_SHARE_GUARDIAN: 'O código do tutor precisa do tutor escolhido.',
  INVALID_SHARE_EXPIRATION: 'O prazo do código vai de agora até 90 dias.',
  VALIDATION_ERROR: 'Confira os campos do formulário.',
  NOT_THE_AUTHOR: 'Só quem escreveu este registro pode mudar.',
  WRONG_ACCOUNT_TYPE: 'O tipo da sua conta não faz isso.',
  INVITE_NOT_FOUND: 'Código não encontrado. Confira as letras e os números.',
  INVITE_NOT_AVAILABLE:
    'Este código não vale mais: ele venceu ou já foi usado. Peça um novo.',
  PATIENT_ALREADY_OWNED: 'Este pet já tem um tutor com conta no VetInfo.',
  GUARDIAN_EMAIL_REQUIRED:
    'Cadastre o tutor com e-mail neste paciente antes de convidar. O convite vai para esse e-mail.',
  INVITE_EMAIL_MISMATCH:
    'Este convite foi para outro e-mail. Entre com a conta do e-mail que recebeu o convite.',
  INVITE_CONFIRMATION_REQUIRED: 'Confirme que este pet é seu para aceitar.',
  ACCESS_REQUEST_NOT_FOUND: 'Este pedido não existe mais ou já foi respondido.',
  TOO_MANY_PENDING_REQUESTS:
    'Você tem muitos pedidos sem resposta. Cancele alguns antes de pedir de novo.',
  INVALID_PET_SELECTION: 'Escolha um ou mais pets seus.',
  ACCESS_NOT_FOUND: 'Este acesso não existe ou já foi tirado.',
}

export const errorMessage = (code: string) =>
  MESSAGES[code] ?? 'Algo deu errado. Tente de novo.'
