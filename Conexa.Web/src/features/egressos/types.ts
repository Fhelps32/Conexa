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

export interface ResumoEgressos {
  total: number
  formados: number
  transferidos: number
  evadidos: number
}
