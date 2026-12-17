import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { FiltroFormularios, FormularioCriadoInfo, FormularioItem, NovoFormulario, OpcoesFormulario, ResumoFormularios } from '../types'

export interface FormulariosService {
  listar(filtro: FiltroFormularios, pagina: PaginaRequest): Promise<PaginaResultado<FormularioItem>>
  obterResumo(): Promise<ResumoFormularios>
  obterOpcoes(): Promise<OpcoesFormulario>
  criar(dados: NovoFormulario): Promise<FormularioCriadoInfo>
}
