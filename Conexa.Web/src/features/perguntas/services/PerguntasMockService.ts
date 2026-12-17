import { cursos, etiquetas, formularioPerguntas, perguntas } from '@/mocks/db'
import { paginar, simularAtraso } from '@/mocks/utils'
import { TipoPergunta, type Etiqueta, type PerguntaDoBanco } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { ErroDeCampo } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type {
  EtiquetaOpcao,
  FaixaUsos,
  FiltroPerguntas,
  NovaPergunta,
  OpcoesPergunta,
  PerguntaCriadaInfo,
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
}
