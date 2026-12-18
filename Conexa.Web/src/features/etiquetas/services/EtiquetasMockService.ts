import { cursos, disparoEtiquetas, etiquetas, formularios, perguntas, pessoas, turmas } from '@/mocks/db'
import { pessoaNaEtiqueta } from '@/mocks/regras'
import { paginar, removerOnde, simularAtraso } from '@/mocks/utils'
import { TipoEtiqueta, type Etiqueta } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import type {
  EtiquetaEdicao,
  EtiquetaResumo,
  FaixaEgressos,
  FiltroEtiquetas,
  FiltroUso,
  NovaEtiqueta,
  OpcoesEtiqueta,
  ResumoEtiquetas,
} from '../types'
import type { EtiquetasService } from './EtiquetasService'

function contarEgressos(etiqueta: Etiqueta): number {
  return pessoas.filter((pessoa) => pessoaNaEtiqueta(pessoa, turmas.find((t) => t.idTurma === pessoa.idTurma), etiqueta)).length
}

function resumir(etiqueta: Etiqueta): EtiquetaResumo {
  return {
    ...etiqueta,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
    usosEmPerguntas: etiqueta.idsPerguntas.length,
    usosEmFormularios: etiqueta.idsFormularios.length,
    usosEmDisparos: disparoEtiquetas.filter((d) => d.idEtiqueta === etiqueta.idEtiqueta).length,
    quantidadeEgressos: contarEgressos(etiqueta),
  }
}

function passaNoUso(quantidade: number, filtro: FiltroUso): boolean {
  if (filtro === 'com') return quantidade > 0
  if (filtro === 'sem') return quantidade === 0
  return true
}

function passaNaFaixa(quantidade: number, faixa: FaixaEgressos): boolean {
  switch (faixa) {
    case 'nenhum':
      return quantidade === 0
    case 'ate5':
      return quantidade >= 1 && quantidade <= 5
    case 'de6a10':
      return quantidade >= 6 && quantidade <= 10
    case 'mais10':
      return quantidade > 10
    default:
      return true
  }
}

export class EtiquetasMockService implements EtiquetasService {
  async listar(filtro: FiltroEtiquetas, pagina: PaginaRequest): Promise<PaginaResultado<EtiquetaResumo>> {
    await simularAtraso()
    const termo = normalizar(filtro.busca)

    const filtradas = etiquetas
      .map(resumir)
      .filter((e) => !termo || normalizar(`${e.titulo} ${e.descricao ?? ''}`).includes(termo))
      .filter((e) => filtro.tipo === undefined || e.tipo === filtro.tipo)
      .filter((e) => filtro.idCurso === undefined || e.idsCursos.length === 0 || e.idsCursos.includes(filtro.idCurso))
      .filter((e) => passaNoUso(e.usosEmPerguntas, filtro.perguntas))
      .filter((e) => passaNoUso(e.usosEmFormularios, filtro.formularios))
      .filter((e) => passaNoUso(e.usosEmDisparos, filtro.disparos))
      .filter((e) => passaNaFaixa(e.quantidadeEgressos, filtro.egressos))
      .sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao))

    return paginar(filtradas, pagina)
  }

  async obterResumo(): Promise<ResumoEtiquetas> {
    await simularAtraso()
    const resumidas = etiquetas.map(resumir)

    return {
      total: resumidas.length,
      genericas: resumidas.filter((e) => e.tipo === TipoEtiqueta.Generica).length,
      especificas: resumidas.filter((e) => e.tipo === TipoEtiqueta.Especifica).length,
      semUso: resumidas.filter((e) => e.usosEmPerguntas + e.usosEmFormularios + e.usosEmDisparos === 0).length,
    }
  }

  async obterOpcoes(): Promise<OpcoesEtiqueta> {
    await simularAtraso()
    const periodos = [...new Set(turmas.map((t) => t.periodoLetivo))].sort().reverse()

    return {
      cursos: cursos.map(({ idCurso, nome }) => ({ idCurso, nome })),
      periodosLetivos: periodos,
      formularios: [...formularios],
      perguntas: [...perguntas],
    }
  }

  async criar(dados: NovaEtiqueta): Promise<Etiqueta> {
    await simularAtraso(600)

    const repetida = etiquetas.some((e) => normalizar(e.titulo) === normalizar(dados.titulo))
    if (repetida) throw new ErroDeCampo('titulo', 'Já existe uma etiqueta com esse título.')

    const nova: Etiqueta = {
      ...dados,
      idEtiqueta: Math.max(0, ...etiquetas.map((e) => e.idEtiqueta)) + 1,
      dataCriacao: new Date().toISOString(),
    }
    etiquetas.push(nova)
    return nova
  }

  async obter(idEtiqueta: number): Promise<EtiquetaEdicao | null> {
    await simularAtraso()
    const etiqueta = etiquetas.find((e) => e.idEtiqueta === idEtiqueta)
    if (!etiqueta) return null
    return {
      ...etiqueta,
      usosEmDisparos: disparoEtiquetas.filter((d) => d.idEtiqueta === idEtiqueta).length,
    }
  }

  async atualizar(idEtiqueta: number, dados: NovaEtiqueta): Promise<Etiqueta> {
    await simularAtraso(600)
    const etiqueta = etiquetas.find((e) => e.idEtiqueta === idEtiqueta)
    if (!etiqueta) throw new ErroDeRegra('Essa etiqueta não existe mais.')

    const repetida = etiquetas.some((e) => e.idEtiqueta !== idEtiqueta && normalizar(e.titulo) === normalizar(dados.titulo))
    if (repetida) throw new ErroDeCampo('titulo', 'Já existe uma etiqueta com esse título.')

    Object.assign(etiqueta, { ...dados, descricao: dados.descricao })
    return { ...etiqueta }
  }

  async excluir(idEtiqueta: number): Promise<void> {
    await simularAtraso(500)
    const disparosDela = disparoEtiquetas.filter((d) => d.idEtiqueta === idEtiqueta).length
    if (disparosDela > 0) {
      throw new ErroDeRegra('Essa etiqueta já foi usada em disparos e precisa continuar no histórico.')
    }
    removerOnde(etiquetas, (e) => e.idEtiqueta === idEtiqueta)
  }
}
