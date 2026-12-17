import type { Escolaridade, Situacao, Turno, Unidade } from './enums'

export interface Curso {
  idCurso: number
  nome: string
  escolaridade: Escolaridade
  unidade: Unidade
  turno: Turno
}

export interface Turma {
  idTurma: number
  idCurso: number
  periodo: number
  periodoLetivo: string
}

export interface Pessoa {
  idPessoa: number
  idTurma: number
  nome: string
  matricula: string
  email: string
  telefone: string
  situacao: Situacao
}