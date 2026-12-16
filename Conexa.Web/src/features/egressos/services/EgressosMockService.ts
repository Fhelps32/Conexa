import { cursos, pessoas, turmas } from '@/mocks/db'
import { paginar, simularAtraso } from '@/mocks/utils'
import { Situacao, type Pessoa } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EgressoResumo, FiltroEgressos, ResumoEgressos } from '../types'
import type { EgressosService } from './EgressosService'

export class EgressosMockService implements EgressosService {
  async listar(filtro: FiltroEgressos, pagina: PaginaRequest): Promise<PaginaResultado<EgressoResumo>> {
    await simularAtraso()

    const busca = filtro.busca?.trim().toLowerCase()

    const filtradas = pessoas.filter(
      (p) =>
        (filtro.idCurso === undefined || this.cursoDa(p).idCurso === filtro.idCurso) &&
        (filtro.situacao === undefined || p.situacao === filtro.situacao) &&
        (!busca || p.nome.toLowerCase().includes(busca) || p.matricula.includes(busca)),
    )

    return paginar(filtradas.map((p) => this.paraResumo(p)), pagina)
  }

  async obterResumo(): Promise<ResumoEgressos> {
    await simularAtraso()
    const contar = (situacoes: Situacao[]) => pessoas.filter((p) => situacoes.includes(p.situacao)).length

    return {
      total: pessoas.length,
      formados: contar([Situacao.Formado]),
      transferidos: contar([Situacao.Transferido]),
      evadidos: contar([Situacao.Trancado, Situacao.NaoRenovado, Situacao.Desistente]),
    }
  }

  private turmaDa(pessoa: Pessoa) {
    return turmas.find((t) => t.idTurma === pessoa.idTurma)!
  }

  private cursoDa(pessoa: Pessoa) {
    return cursos.find((c) => c.idCurso === this.turmaDa(pessoa).idCurso)!
  }

  private paraResumo(pessoa: Pessoa): EgressoResumo {
    return {
      idPessoa: pessoa.idPessoa,
      nome: pessoa.nome,
      matricula: pessoa.matricula,
      curso: this.cursoDa(pessoa).nome,
      periodoLetivo: this.turmaDa(pessoa).periodoLetivo,
      situacao: pessoa.situacao,
    }
  }
}
