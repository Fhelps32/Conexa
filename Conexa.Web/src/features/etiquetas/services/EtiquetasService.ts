import type { Etiqueta } from '@/domain'
import type { NovaEtiqueta, OpcoesEtiqueta } from '../types'

export interface EtiquetasService {
  listar(): Promise<Etiqueta[]>
  obterOpcoes(): Promise<OpcoesEtiqueta>
  criar(dados: NovaEtiqueta): Promise<Etiqueta>
}
