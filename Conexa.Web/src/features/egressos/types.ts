import type { Situacao } from '@/domain'

export interface EgressoResumo {
  idPessoa: number
  nome: string
  matricula: string
  curso: string
  periodoLetivo: string
  situacao: Situacao
}

export interface FiltroEgressos {
  busca?: string
  idCurso?: number
  situacao?: Situacao
}