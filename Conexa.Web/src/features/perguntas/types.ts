import type { CorEtiqueta, TipoEtiqueta, TipoPergunta } from '@/domain'

export interface EscalaNota {
  minimo: number
  maximo: number
  rotuloMinimo: string
  rotuloMaximo: string
}

export interface NovaPergunta {
  texto: string
  ajuda?: string
  tipo: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala?: EscalaNota
  idsEtiquetas: number[]
}

export interface PerguntaCriadaInfo extends NovaPergunta {
  idPergunta: number
}

export interface RascunhoPergunta {
  texto: string
  ajuda: string
  tipo?: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala: EscalaNota
  idsEtiquetas: number[]
}

export type ErrosPergunta = Partial<Record<keyof RascunhoPergunta, string>>

export interface EtiquetaOpcao {
  idEtiqueta: number
  titulo: string
  cor: CorEtiqueta
  tipo: TipoEtiqueta
  nomesCursos: string[]
}

export interface OpcoesPergunta {
  etiquetas: EtiquetaOpcao[]
}
