import type { Etiqueta } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EtiquetaResumo, FiltroEtiquetas, NovaEtiqueta, OpcoesEtiqueta, ResumoEtiquetas } from '../types'

export interface EtiquetasService {
  listar(filtro: FiltroEtiquetas, pagina: PaginaRequest): Promise<PaginaResultado<EtiquetaResumo>>
  obterResumo(): Promise<ResumoEtiquetas>
  obterOpcoes(): Promise<OpcoesEtiqueta>
  criar(dados: NovaEtiqueta): Promise<Etiqueta>
}
