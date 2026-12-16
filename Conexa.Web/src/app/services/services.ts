import type { EgressosService } from '@/features/egressos/services/EgressosService'
import { EgressosMockService } from '@/features/egressos/services/EgressosMockService'
import type { EtiquetasService } from '@/features/etiquetas/services/EtiquetasService'
import { EtiquetasMockService } from '@/features/etiquetas/services/EtiquetasMockService'

export interface Services {
  egressos: EgressosService
  etiquetas: EtiquetasService
}

export function criarServicosMock(): Services {
  return {
    egressos: new EgressosMockService(),
    etiquetas: new EtiquetasMockService(),
  }
}
