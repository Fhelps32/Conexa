import { StatusEnvio, TipoPergunta, type EnvioFormulario, type PerguntaDoBanco, type Resposta } from '@/domain'
import { cursos, disparos, envios, formularioPerguntas, formularios, perguntas, pessoas, respostas, turmas } from '@/mocks/db'
import { simularAtraso } from '@/mocks/utils'
import { ErroDeRegra } from '@/shared/utils/erros'
import {
  MINIMO_RESPOSTAS_VISIVEIS,
  type ContagemDeResposta,
  type FiltroResultado,
  type ResultadoFormulario,
  type ResultadoItem,
  type ResultadoPergunta,
  type TabelaAnonima,
} from '../types'
import type { ResultadosService } from './ResultadosService'

function cursoDoEnvio(envio: EnvioFormulario): number | undefined {
  const pessoa = pessoas.find((p) => p.idPessoa === envio.idPessoa)
  return turmas.find((t) => t.idTurma === pessoa?.idTurma)?.idCurso
}

function enviosDoFiltro(idFormulario: number, filtro: FiltroResultado): EnvioFormulario[] {
  return envios.filter(
    (e) =>
      e.idFormulario === idFormulario &&
      (filtro.idDisparo === undefined || e.idDisparo === filtro.idDisparo) &&
      (filtro.idCurso === undefined || cursoDoEnvio(e) === filtro.idCurso),
  )
}

function perguntasDoFormulario(idFormulario: number): PerguntaDoBanco[] {
  return formularioPerguntas
    .filter((f) => f.idFormulario === idFormulario)
    .map((f) => perguntas.find((p) => p.idPergunta === f.idPergunta))
    .filter((p) => p !== undefined)
}

function embaralhar<T>(itens: T[], chave: (item: T) => number): T[] {
  const peso = (n: number) => (Math.imul(n ^ 0x5bd1e995, 2654435761) >>> 0) % 100003
  return [...itens].sort((a, b) => peso(chave(a)) - peso(chave(b)))
}

function rotulosDaPergunta(pergunta: PerguntaDoBanco): string[] {
  switch (pergunta.tipo) {
    case TipoPergunta.SimNao:
      return ['Sim', 'Não']
    case TipoPergunta.Nota: {
      const { minimo, maximo } = pergunta.escala ?? { minimo: 1, maximo: 5 }
      return Array.from({ length: maximo - minimo + 1 }, (_, i) => String(minimo + i))
    }
    case TipoPergunta.TextoLivre:
      return []
    default:
      return pergunta.opcoes
  }
}

function indiceDaResposta(pergunta: PerguntaDoBanco, resposta: Resposta): number | undefined {
  switch (pergunta.tipo) {
    case TipoPergunta.SimNao:
      return resposta.valorBooleano === undefined ? undefined : resposta.valorBooleano ? 0 : 1
    case TipoPergunta.Nota:
      return resposta.valorNumero === undefined ? undefined : resposta.valorNumero - (pergunta.escala?.minimo ?? 1)
    default:
      return resposta.idOpcao
  }
}

function resultadoDaPergunta(pergunta: PerguntaDoBanco, dasRespostas: Resposta[]): ResultadoPergunta {
  const daPergunta = dasRespostas.filter((r) => r.idPergunta === pergunta.idPergunta)
  const respondidas = new Set(daPergunta.map((r) => r.idEnvioFormulario)).size
  const contagens: ContagemDeResposta[] = rotulosDaPergunta(pergunta).map((rotulo) => ({ rotulo, quantidade: 0 }))

  for (const resposta of daPergunta) {
    const indice = indiceDaResposta(pergunta, resposta)
    if (indice !== undefined && contagens[indice]) contagens[indice].quantidade++
  }

  const notas = daPergunta.map((r) => r.valorNumero).filter((n) => n !== undefined)
  const textos = embaralhar(
    daPergunta.filter((r) => r.valorTexto?.trim()),
    (r) => r.idResposta,
  ).map((r) => r.valorTexto!.trim())

  return {
    idPergunta: pergunta.idPergunta,
    texto: pergunta.texto,
    tipo: pergunta.tipo,
    obrigatoria: pergunta.obrigatoria,
    respondidas,
    contagens,
    escala: pergunta.escala,
    media: pergunta.tipo === TipoPergunta.Nota && notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : undefined,
    textos,
  }
}

function valorDaCelula(pergunta: PerguntaDoBanco, daPessoa: Resposta[]): string {
  const doEnvio = daPessoa.filter((r) => r.idPergunta === pergunta.idPergunta)
  if (!doEnvio.length) return ''
  const rotulos = rotulosDaPergunta(pergunta)
  if (pergunta.tipo === TipoPergunta.TextoLivre) return doEnvio[0].valorTexto?.trim() ?? ''
  return doEnvio
    .map((r) => rotulos[indiceDaResposta(pergunta, r) ?? -1])
    .filter(Boolean)
    .join(' | ')
}

export class ResultadosMockService implements ResultadosService {
  async listar(): Promise<ResultadoItem[]> {
    await simularAtraso()
    return formularios
      .map((formulario) => {
        const dele = disparos.filter((d) => d.idFormulario === formulario.idFormulario)
        const seus = envios.filter((e) => e.idFormulario === formulario.idFormulario)
        return {
          idFormulario: formulario.idFormulario,
          titulo: formulario.titulo,
          status: formulario.status,
          quantidadeDisparos: dele.length,
          entregues: seus.filter((e) => e.status !== StatusEnvio.Falhou).length,
          respondidos: seus.filter((e) => e.status === StatusEnvio.Respondido).length,
          ultimoDisparo: dele.map((d) => d.dataDisparo).sort().at(-1) ?? '',
        }
      })
      .filter((item) => item.quantidadeDisparos > 0)
      .sort((a, b) => b.ultimoDisparo.localeCompare(a.ultimoDisparo))
  }

  async obter(idFormulario: number, filtro: FiltroResultado): Promise<ResultadoFormulario | null> {
    await simularAtraso()
    const formulario = formularios.find((f) => f.idFormulario === idFormulario)
    if (!formulario) return null

    const todos = envios.filter((e) => e.idFormulario === idFormulario)
    const doFiltro = enviosDoFiltro(idFormulario, filtro)
    const respondidos = doFiltro.filter((e) => e.status === StatusEnvio.Respondido)
    const protegido = respondidos.length < MINIMO_RESPOSTAS_VISIVEIS
    const ids = new Set(respondidos.map((e) => e.idEnvioFormulario))
    const dasRespostas = protegido ? [] : respostas.filter((r) => ids.has(r.idEnvioFormulario))
    const idsCursos = new Set(todos.map(cursoDoEnvio))

    return {
      idFormulario,
      titulo: formulario.titulo,
      status: formulario.status,
      opcoes: {
        disparos: disparos
          .filter((d) => d.idFormulario === idFormulario)
          .map(({ idDisparo, nome }) => ({ idDisparo, nome })),
        cursos: cursos.filter((c) => idsCursos.has(c.idCurso)).map(({ idCurso, nome }) => ({ idCurso, nome })),
      },
      participacao: {
        enviados: doFiltro.length,
        entregues: doFiltro.filter((e) => e.status !== StatusEnvio.Falhou).length,
        naoEntregues: doFiltro.filter((e) => e.status === StatusEnvio.Falhou).length,
        respondidos: respondidos.length,
      },
      protegido,
      perguntas: protegido ? [] : perguntasDoFormulario(idFormulario).map((p) => resultadoDaPergunta(p, dasRespostas)),
    }
  }

  async respostasAnonimas(idFormulario: number, filtro: FiltroResultado): Promise<TabelaAnonima> {
    await simularAtraso()
    const respondidos = enviosDoFiltro(idFormulario, filtro).filter((e) => e.status === StatusEnvio.Respondido)
    if (respondidos.length < MINIMO_RESPOSTAS_VISIVEIS) {
      throw new ErroDeRegra(`São precisas pelo menos ${MINIMO_RESPOSTAS_VISIVEIS} respostas para exportar sem identificar ninguém.`)
    }

    const doFormulario = perguntasDoFormulario(idFormulario)
    return {
      colunas: doFormulario.map((p) => p.texto.replace(/[*_]/g, '')),
      linhas: embaralhar(respondidos, (e) => e.idEnvioFormulario).map((envio) => {
        const daPessoa = respostas.filter((r) => r.idEnvioFormulario === envio.idEnvioFormulario)
        return doFormulario.map((p) => valorDaCelula(p, daPessoa))
      }),
    }
  }
}
