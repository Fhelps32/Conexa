import type { EgressosService } from '@/features/egressos/services/EgressosService'
import { EgressosMockService } from '@/features/egressos/services/EgressosMockService'

export interface Services {
  egressos: EgressosService
}

export function criarServicosMock(): Services {
  return {
    egressos: new EgressosMockService(),
  }
}