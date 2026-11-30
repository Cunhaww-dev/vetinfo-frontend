// Os nomes das áreas de atuação. O back guarda só o slug (lista em
// users/domain/specialties.ts no back). O grupo organiza a lista do campo.
export const MAX_SPECIALTIES = 5

export const SPECIALTIES: { value: string; label: string; group: string }[] = [
  { value: 'small-animals', label: 'Pequenos animais', group: 'Animais' },
  { value: 'large-animals', label: 'Grandes animais', group: 'Animais' },
  { value: 'equines', label: 'Equinos', group: 'Animais' },
  {
    value: 'wild-and-exotic',
    label: 'Silvestres e exóticos',
    group: 'Animais',
  },
  { value: 'birds', label: 'Aves', group: 'Animais' },
  { value: 'felines', label: 'Medicina felina', group: 'Animais' },
  { value: 'surgery', label: 'Cirurgia', group: 'Especialidades' },
  { value: 'anesthesiology', label: 'Anestesiologia', group: 'Especialidades' },
  {
    value: 'emergency-and-intensive-care',
    label: 'Emergência e terapia intensiva',
    group: 'Especialidades',
  },
  { value: 'dermatology', label: 'Dermatologia', group: 'Especialidades' },
  { value: 'cardiology', label: 'Cardiologia', group: 'Especialidades' },
  { value: 'ophthalmology', label: 'Oftalmologia', group: 'Especialidades' },
  { value: 'dentistry', label: 'Odontologia', group: 'Especialidades' },
  { value: 'orthopedics', label: 'Ortopedia', group: 'Especialidades' },
  { value: 'oncology', label: 'Oncologia', group: 'Especialidades' },
  { value: 'neurology', label: 'Neurologia', group: 'Especialidades' },
  { value: 'endocrinology', label: 'Endocrinologia', group: 'Especialidades' },
  {
    value: 'nephrology-and-urology',
    label: 'Nefrologia e urologia',
    group: 'Especialidades',
  },
  {
    value: 'diagnostic-imaging',
    label: 'Diagnóstico por imagem',
    group: 'Especialidades',
  },
  {
    value: 'clinical-pathology',
    label: 'Patologia clínica',
    group: 'Especialidades',
  },
  { value: 'reproduction', label: 'Reprodução', group: 'Especialidades' },
  { value: 'nutrition', label: 'Nutrição', group: 'Especialidades' },
  {
    value: 'behavior',
    label: 'Comportamento animal',
    group: 'Especialidades',
  },
  {
    value: 'physiotherapy',
    label: 'Fisioterapia e reabilitação',
    group: 'Especialidades',
  },
  { value: 'acupuncture', label: 'Acupuntura', group: 'Especialidades' },
]

export const specialtyLabel = (value: string) =>
  SPECIALTIES.find((item) => item.value === value)?.label ?? value
