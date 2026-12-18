import type { EscalaNota, StatusFormulario, TipoPergunta } from '@/domain'

export const MINIMO_RESPOSTAS_VISIVEIS = 5

export interface ResultadoItem {
  idFormulario: number
  titulo: string
  status: StatusFormulario
  quantidadeDisparos: number
  entregues: number
  respondidos: number
  ultimoDisparo: string
}

export interface FiltroResultado {
  idDisparo?: number
  idCurso?: number
}

export interface Participacao {
  enviados: number
  entregues: number
  naoEntregues: number
  respondidos: number
}

export interface ContagemDeResposta {
  rotulo: string
  quantidade: number
}

export interface ResultadoPergunta {
  idPergunta: number
  texto: string
  tipo: TipoPergunta
  obrigatoria: boolean
  respondidas: number
  contagens: ContagemDeResposta[]
  escala?: EscalaNota
  media?: number
  textos: string[]
}

export interface ResultadoFormulario {
  idFormulario: number
  titulo: string
  status: StatusFormulario
  opcoes: {
    disparos: { idDisparo: number; nome: string }[]
    cursos: { idCurso: number; nome: string }[]
  }
  participacao: Participacao
  protegido: boolean
  perguntas: ResultadoPergunta[]
}

export interface TabelaAnonima {
  colunas: string[]
  linhas: string[][]
}
