import { cursos, disparos, etiquetas, formularioPerguntas, formularios, perguntas } from '@/mocks/db'
import { paginar, removerOnde, simularAtraso, substituirIds } from '@/mocks/utils'
import { TipoPergunta, type Etiqueta, type PerguntaDoBanco } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type {
  EtiquetaOpcao,
  FaixaUsos,
  FiltroPerguntas,
  NovaPergunta,
  OpcoesPergunta,
  FormularioDaPergunta,
  PerguntaCriadaInfo,
  PerguntaEdicao,
  PerguntaItem,
  ResumoPerguntas,
} from '../types'
import type { PerguntasService } from './PerguntasService'

function paraOpcao(etiqueta: Etiqueta): EtiquetaOpcao {
  return {
    idEtiqueta: etiqueta.idEtiqueta,
    titulo: etiqueta.titulo,
    cor: etiqueta.cor,
    tipo: etiqueta.tipo,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
  }
}

function montarItem(pergunta: PerguntaDoBanco): PerguntaItem {
  return {
    ...pergunta,
    etiquetas: etiquetas.filter((e) => e.idsPerguntas.includes(pergunta.idPergunta)).map(paraOpcao),
    usosEmFormularios: formularioPerguntas.filter((f) => f.idPergunta === pergunta.idPergunta).length,
  }
}

function passaNaFaixa(usos: number, faixa: FaixaUsos): boolean {
  switch (faixa) {
    case 'nenhum':
      return usos === 0
    case 'de1a2':
      return usos >= 1 && usos <= 2
    case 'mais3':
      return usos >= 3
    default:
      return true
  }
}

function formulariosDa(idPergunta: number): FormularioDaPergunta[] {
  return formularioPerguntas
    .filter((f) => f.idPergunta === idPergunta)
    .map(({ idFormulario }) => ({
      idFormulario,
      titulo: formularios.find((f) => f.idFormulario === idFormulario)?.titulo ?? '—',
      disparado: disparos.some((d) => d.idFormulario === idFormulario),
    }))
}

function mesmaResposta(a: Omit<NovaPergunta, 'idsEtiquetas' | 'ajuda'>, b: Omit<NovaPergunta, 'idsEtiquetas' | 'ajuda'>): boolean {
  return (
    a.texto === b.texto &&
    a.tipo === b.tipo &&
    a.obrigatoria === b.obrigatoria &&
    JSON.stringify(a.opcoes) === JSON.stringify(b.opcoes) &&
    JSON.stringify(a.escala ?? null) === JSON.stringify(b.escala ?? null)
  )
}

function ligarEtiquetas(idPergunta: number, idsEtiquetas: number[]) {
  for (const etiqueta of etiquetas) {
    const outras = etiqueta.idsPerguntas.filter((id) => id !== idPergunta)
    substituirIds(etiqueta.idsPerguntas, idsEtiquetas.includes(etiqueta.idEtiqueta) ? [...outras, idPergunta] : outras)
  }
}

export class PerguntasMockService implements PerguntasService {
  async listar(filtro: FiltroPerguntas, pagina: PaginaRequest): Promise<PaginaResultado<PerguntaItem>> {
    await simularAtraso()
    const termo = normalizar(filtro.busca)

    const filtradas = perguntas
      .map(montarItem)
      .filter((p) => !termo || normalizar(`${textoSemFormatacao(p.texto)} ${p.ajuda ?? ''}`).includes(termo))
      .filter((p) => filtro.tipo === undefined || p.tipo === filtro.tipo)
      .filter((p) => filtro.idsEtiquetas.length === 0 || p.etiquetas.some((e) => filtro.idsEtiquetas.includes(e.idEtiqueta)))
      .filter((p) => passaNaFaixa(p.usosEmFormularios, filtro.usos))
      .sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao))

    return paginar(filtradas, pagina)
  }

  async obterResumo(): Promise<ResumoPerguntas> {
    await simularAtraso()
    const itens = perguntas.map(montarItem)

    return {
      total: itens.length,
      deEscolha: itens.filter((p) => p.tipo === TipoPergunta.EscolhaUnica || p.tipo === TipoPergunta.MultiplaEscolha).length,
      textoLivre: itens.filter((p) => p.tipo === TipoPergunta.TextoLivre).length,
      semUso: itens.filter((p) => p.usosEmFormularios === 0).length,
    }
  }

  async obterOpcoes(): Promise<OpcoesPergunta> {
    await simularAtraso()
    return {
      etiquetas: etiquetas.map(paraOpcao),
      perguntas: perguntas.map(({ idPergunta, texto, tipo }) => ({ idPergunta, texto, tipo })),
    }
  }

  async criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo> {
    await simularAtraso(600)

    const chave = normalizar(textoSemFormatacao(dados.texto))
    const repetida = perguntas.some((p) => normalizar(textoSemFormatacao(p.texto)) === chave)
    if (repetida) throw new ErroDeCampo('texto', 'Já existe uma pergunta com esse enunciado.')

    const idPergunta = Math.max(0, ...perguntas.map((p) => p.idPergunta)) + 1
    const { idsEtiquetas, ...pergunta } = dados
    perguntas.push({ ...pergunta, idPergunta, dataCriacao: new Date().toISOString() })

    for (const etiqueta of etiquetas) {
      if (idsEtiquetas.includes(etiqueta.idEtiqueta)) etiqueta.idsPerguntas.push(idPergunta)
    }

    return { ...dados, idPergunta }
  }

  async obter(idPergunta: number): Promise<PerguntaEdicao | null> {
    await simularAtraso()
    const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
    if (!pergunta) return null
    return {
      idPergunta,
      texto: pergunta.texto,
      ajuda: pergunta.ajuda,
      tipo: pergunta.tipo,
      obrigatoria: pergunta.obrigatoria,
      opcoes: [...pergunta.opcoes],
      escala: pergunta.escala ? { ...pergunta.escala } : undefined,
      idsEtiquetas: etiquetas.filter((e) => e.idsPerguntas.includes(idPergunta)).map((e) => e.idEtiqueta),
      formularios: formulariosDa(idPergunta),
    }
  }

  async atualizar(idPergunta: number, dados: NovaPergunta): Promise<PerguntaCriadaInfo> {
    await simularAtraso(600)
    const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
    if (!pergunta) throw new ErroDeRegra('Essa pergunta não existe mais.')

    const travada = formulariosDa(idPergunta).some((f) => f.disparado)
    if (travada && !mesmaResposta(pergunta, dados)) {
      throw new ErroDeRegra('Essa pergunta já foi enviada aos egressos. Só dá para mudar o texto de apoio e as etiquetas.')
    }

    const chave = normalizar(textoSemFormatacao(dados.texto))
    const repetida = perguntas.some((p) => p.idPergunta !== idPergunta && normalizar(textoSemFormatacao(p.texto)) === chave)
    if (repetida) throw new ErroDeCampo('texto', 'Já existe uma pergunta com esse enunciado.')

    const { idsEtiquetas, ...campos } = dados
    Object.assign(pergunta, { ...campos, ajuda: campos.ajuda, escala: campos.escala })
    ligarEtiquetas(idPergunta, idsEtiquetas)

    return { ...dados, idPergunta }
  }

  async excluir(idPergunta: number): Promise<void> {
    await simularAtraso(500)
    const usos = formulariosDa(idPergunta)
    if (usos.length > 0) {
      throw new ErroDeRegra(`Essa pergunta está em ${usos.length === 1 ? '1 formulário' : `${usos.length} formulários`}. Tire dos formulários antes de excluir.`)
    }
    removerOnde(perguntas, (p) => p.idPergunta === idPergunta)
    ligarEtiquetas(idPergunta, [])
  }
}
