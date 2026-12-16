import type { EgressosService } from '@/features/egressos/services/EgressosService'
import { EgressosMockService } from '@/features/egressos/services/EgressosMockService'
import type { EtiquetasService } from '@/features/etiquetas/services/EtiquetasService'
import { EtiquetasMockService } from '@/features/etiquetas/services/EtiquetasMockService'
import type { PerguntasService } from '@/features/perguntas/services/PerguntasService'
import { PerguntasMockService } from '@/features/perguntas/services/PerguntasMockService'

export interface Services {
  egressos: EgressosService
  etiquetas: EtiquetasService
  perguntas: PerguntasService
}

export function criarServicosMock(): Services {
  return {
    egressos: new EgressosMockService(),
    etiquetas: new EtiquetasMockService(),
    perguntas: new PerguntasMockService(),
  }
}
