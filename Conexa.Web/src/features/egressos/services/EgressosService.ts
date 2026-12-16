import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EgressoResumo, FiltroEgressos } from '../types'

export interface EgressosService {
  listar(filtro: FiltroEgressos, pagina: PaginaRequest): Promise<PaginaResultado<EgressoResumo>>
}