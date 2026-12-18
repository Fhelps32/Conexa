import type { CorEtiqueta, Etiqueta, FormularioResumo, PerguntaResumo, Situacao, TipoEtiqueta } from '@/domain'

export type NovaEtiqueta = Omit<Etiqueta, 'idEtiqueta' | 'dataCriacao'>

export interface RascunhoEtiqueta {
  titulo: string
  tipo?: TipoEtiqueta
  cor: CorEtiqueta
  idsCursos: number[]
  descricao: string
  idsFormularios: number[]
  idsPerguntas: number[]
  periodosLetivos: string[]
  situacoes: Situacao[]
}

export type ErrosEtiqueta = Partial<Record<keyof RascunhoEtiqueta, string>>

export interface CursoOpcao {
  idCurso: number
  nome: string
}

export interface OpcoesEtiqueta {
  cursos: CursoOpcao[]
  periodosLetivos: string[]
  formularios: FormularioResumo[]
  perguntas: PerguntaResumo[]
}

export type FiltroUso = 'qualquer' | 'com' | 'sem'

export type FaixaEgressos = 'qualquer' | 'nenhum' | 'ate5' | 'de6a10' | 'mais10'

export interface FiltroEtiquetas {
  busca: string
  tipo?: TipoEtiqueta
  idCurso?: number
  perguntas: FiltroUso
  formularios: FiltroUso
  disparos: FiltroUso
  egressos: FaixaEgressos
}

export interface EtiquetaResumo extends Etiqueta {
  nomesCursos: string[]
  usosEmPerguntas: number
  usosEmFormularios: number
  usosEmDisparos: number
  quantidadeEgressos: number
}

export interface ResumoEtiquetas {
  total: number
  genericas: number
  especificas: number
  semUso: number
}

export interface EtiquetaEdicao extends Etiqueta {
  usosEmDisparos: number
}
