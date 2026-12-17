import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { FiltroPerguntas, NovaPergunta, OpcoesPergunta, PerguntaCriadaInfo, PerguntaItem, ResumoPerguntas } from '../types'

export interface PerguntasService {
  listar(filtro: FiltroPerguntas, pagina: PaginaRequest): Promise<PaginaResultado<PerguntaItem>>
  obterResumo(): Promise<ResumoPerguntas>
  obterOpcoes(): Promise<OpcoesPergunta>
  criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo>
}
