import type { EscalaNota, StatusFormulario, TipoPergunta } from '@/domain'
import type { EtiquetaOpcao } from '@/features/perguntas/types'

export type { EtiquetaOpcao } from '@/features/perguntas/types'

export interface PerguntaDisponivel {
  idPergunta: number
  texto: string
  ajuda?: string
  tipo: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala?: EscalaNota
  idsEtiquetas: number[]
  usosEmFormularios: number
}

export interface OpcoesFormulario {
  perguntas: PerguntaDisponivel[]
  etiquetas: EtiquetaOpcao[]
}

export interface NovoFormulario {
  titulo: string
  descricao?: string
  status: StatusFormulario
  idsPerguntas: number[]
  idsEtiquetas: number[]
}

export interface FormularioCriadoInfo extends NovoFormulario {
  idFormulario: number
}

export interface RascunhoFormulario {
  titulo: string
  descricao: string
  idsPerguntas: number[]
  idsEtiquetas: number[]
}

export type ErrosFormulario = Partial<Record<'titulo' | 'descricao' | 'perguntas', string>>

export type UsoEmDisparos = 'qualquer' | 'nunca' | 'usado'

export interface FiltroFormularios {
  busca: string
  status: StatusFormulario[]
  idEtiqueta?: number
  disparos: UsoEmDisparos
}

export interface FormularioItem {
  idFormulario: number
  titulo: string
  descricao?: string
  status: StatusFormulario
  quantidadePerguntas: number
  minutosEstimados: number
  etiquetas: EtiquetaOpcao[]
  quantidadeDisparos: number
  ultimoDisparo?: string
  dataCriacao: string
}

export interface ResumoFormularios {
  total: number
  publicados: number
  rascunhos: number
  nuncaDisparados: number
}

export interface FormularioEdicao extends FormularioCriadoInfo {
  quantidadeDisparos: number
}
