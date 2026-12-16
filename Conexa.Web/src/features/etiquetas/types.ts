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
