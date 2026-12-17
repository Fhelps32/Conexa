import type { Situacao, TipoEtiqueta } from './enums'

export const CORES_ETIQUETA = [1, 2, 3, 4, 5, 6, 7, 8] as const
export type CorEtiqueta = (typeof CORES_ETIQUETA)[number]

export interface Etiqueta {
  idEtiqueta: number
  titulo: string
  tipo: TipoEtiqueta
  cor: CorEtiqueta
  idsCursos: number[]
  descricao?: string
  idsFormularios: number[]
  idsPerguntas: number[]
  periodosLetivos: string[]
  situacoes: Situacao[]
  dataCriacao: string
}
