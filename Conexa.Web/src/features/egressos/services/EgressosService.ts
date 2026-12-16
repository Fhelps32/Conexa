import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EgressoResumo, FiltroEgressos, ResumoEgressos } from '../types'

export interface EgressosService {
  listar(filtro: FiltroEgressos, pagina: PaginaRequest): Promise<PaginaResultado<EgressoResumo>>
  obterResumo(): Promise<ResumoEgressos>
}
