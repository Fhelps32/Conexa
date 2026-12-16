import type { NovaPergunta, OpcoesPergunta, PerguntaCriadaInfo } from '../types'

export interface PerguntasService {
  obterOpcoes(): Promise<OpcoesPergunta>
  criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo>
}
