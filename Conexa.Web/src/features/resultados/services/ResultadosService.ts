import type { FiltroResultado, ResultadoFormulario, ResultadoItem, TabelaAnonima } from '../types'

export interface ResultadosService {
  listar(): Promise<ResultadoItem[]>
  obter(idFormulario: number, filtro: FiltroResultado): Promise<ResultadoFormulario | null>
  respostasAnonimas(idFormulario: number, filtro: FiltroResultado): Promise<TabelaAnonima>
}
