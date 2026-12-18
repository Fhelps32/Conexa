import type { CorEtiqueta, EscalaNota, PerguntaDoBanco, PerguntaResumo, TipoEtiqueta, TipoPergunta } from '@/domain'

export type { EscalaNota } from '@/domain'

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
  perguntas: PerguntaResumo[]
}

export type FaixaUsos = 'qualquer' | 'nenhum' | 'de1a2' | 'mais3'

export interface FiltroPerguntas {
  busca: string
  tipo?: TipoPergunta
  idsEtiquetas: number[]
  usos: FaixaUsos
}

export interface PerguntaItem extends PerguntaDoBanco {
  etiquetas: EtiquetaOpcao[]
  usosEmFormularios: number
}

export interface ResumoPerguntas {
  total: number
  deEscolha: number
  textoLivre: number
  semUso: number
}

export interface FormularioDaPergunta {
  idFormulario: number
  titulo: string
  disparado: boolean
}

export interface PerguntaEdicao extends PerguntaCriadaInfo {
  formularios: FormularioDaPergunta[]
}
