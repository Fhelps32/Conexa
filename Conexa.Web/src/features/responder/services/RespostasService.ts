import type { LinkDeResposta, RespostaDoEgresso } from '../types'

export interface RespostasService {
  abrirLink(codigo: string): Promise<LinkDeResposta>
  enviar(codigo: string, respostas: RespostaDoEgresso[]): Promise<void>
}
