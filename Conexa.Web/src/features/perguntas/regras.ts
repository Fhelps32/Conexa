import { TipoPergunta } from '@/domain'

export const TIPOS_COM_OPCOES: TipoPergunta[] = [TipoPergunta.EscolhaUnica, TipoPergunta.MultiplaEscolha]

export function temOpcoes(tipo?: TipoPergunta): boolean {
  return tipo !== undefined && TIPOS_COM_OPCOES.includes(tipo)
}
