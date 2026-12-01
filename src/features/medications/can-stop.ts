import type { Medication } from '@/types/models'

// Só o uso contínuo que ainda está ativo pode ser encerrado
export const canStop = (medication: Medication) =>
  medication.continuousUse && medication.active
