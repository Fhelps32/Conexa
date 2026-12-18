import { cursos, disparos, etiquetas, formularioPerguntas, formularios, perguntas } from '@/mocks/db'
import { paginar, removerOnde, simularAtraso, substituirIds } from '@/mocks/utils'
import { StatusFormulario, type Etiqueta, type FormularioDoBanco } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { pontuarBusca } from '@/shared/utils/similaridade'
import { normalizar } from '@/shared/utils/texto'
import { minutosEstimados } from '../regras'
import type {
  EtiquetaOpcao,
  FiltroFormularios,
  FormularioCriadoInfo,
  FormularioEdicao,
  FormularioItem,
  NovoFormulario,
  OpcoesFormulario,
  ResumoFormularios,
  UsoEmDisparos,
} from '../types'
import type { FormulariosService } from './FormulariosService'

function paraOpcao(etiqueta: Etiqueta): EtiquetaOpcao {
  return {
    idEtiqueta: etiqueta.idEtiqueta,
    titulo: etiqueta.titulo,
    cor: etiqueta.cor,
    tipo: etiqueta.tipo,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
  }
}

function montarItem(formulario: FormularioDoBanco): FormularioItem {
  const idsPerguntas = formularioPerguntas.filter((f) => f.idFormulario === formulario.idFormulario).map((f) => f.idPergunta)
  const doFormulario = perguntas.filter((p) => idsPerguntas.includes(p.idPergunta))
  const seusDisparos = disparos.filter((d) => d.idFormulario === formulario.idFormulario)

  return {
    idFormulario: formulario.idFormulario,
    titulo: formulario.titulo,
    descricao: formulario.descricao,
    status: formulario.status,
    quantidadePerguntas: idsPerguntas.length,
    minutosEstimados: minutosEstimados(doFormulario),
    etiquetas: etiquetas.filter((e) => e.idsFormularios.includes(formulario.idFormulario)).map(paraOpcao),
    quantidadeDisparos: seusDisparos.length,
    ultimoDisparo: seusDisparos.map((d) => d.dataDisparo).sort().at(-1),
    dataCriacao: formulario.dataCriacao,
  }
}

function passaNosDisparos(quantidade: number, uso: UsoEmDisparos): boolean {
  if (uso === 'nunca') return quantidade === 0
  if (uso === 'usado') return quantidade > 0
  return true
}

function perguntasDo(idFormulario: number): number[] {
  return formularioPerguntas.filter((f) => f.idFormulario === idFormulario).map((f) => f.idPergunta)
}

function disparosDo(idFormulario: number): number {
  return disparos.filter((d) => d.idFormulario === idFormulario).length
}

function ligarEtiquetas(idFormulario: number, idsEtiquetas: number[]) {
  for (const etiqueta of etiquetas) {
    const outros = etiqueta.idsFormularios.filter((id) => id !== idFormulario)
    substituirIds(etiqueta.idsFormularios, idsEtiquetas.includes(etiqueta.idEtiqueta) ? [...outros, idFormulario] : outros)
  }
}

export class FormulariosMockService implements FormulariosService {
  async listar(filtro: FiltroFormularios, pagina: PaginaRequest): Promise<PaginaResultado<FormularioItem>> {
    await simularAtraso()
    const termo = filtro.busca.trim()

    const filtrados = formularios
      .map(montarItem)
      .map((item) => ({ item, nota: termo ? pontuarBusca(termo, `${item.titulo} ${item.descricao ?? ''}`) : 1 }))
      .filter(({ nota }) => nota > 0)
      .filter(({ item }) => filtro.status.length === 0 || filtro.status.includes(item.status))
      .filter(({ item }) => filtro.idEtiqueta === undefined || item.etiquetas.some((e) => e.idEtiqueta === filtro.idEtiqueta))
      .filter(({ item }) => passaNosDisparos(item.quantidadeDisparos, filtro.disparos))
      .sort((a, b) => b.nota - a.nota || b.item.dataCriacao.localeCompare(a.item.dataCriacao))
      .map(({ item }) => item)

    return paginar(filtrados, pagina)
  }

  async obterResumo(): Promise<ResumoFormularios> {
    await simularAtraso()
    const itens = formularios.map(montarItem)

    return {
      total: itens.length,
      publicados: itens.filter((f) => f.status === StatusFormulario.Publicado).length,
      rascunhos: itens.filter((f) => f.status === StatusFormulario.Rascunho).length,
      nuncaDisparados: itens.filter((f) => f.quantidadeDisparos === 0).length,
    }
  }

  async obterOpcoes(): Promise<OpcoesFormulario> {
    await simularAtraso()

    return {
      perguntas: perguntas.map((p) => ({
        idPergunta: p.idPergunta,
        texto: p.texto,
        ajuda: p.ajuda,
        tipo: p.tipo,
        obrigatoria: p.obrigatoria,
        opcoes: p.opcoes,
        escala: p.escala,
        idsEtiquetas: etiquetas.filter((e) => e.idsPerguntas.includes(p.idPergunta)).map((e) => e.idEtiqueta),
        usosEmFormularios: formularioPerguntas.filter((f) => f.idPergunta === p.idPergunta).length,
      })),
      etiquetas: etiquetas.map(paraOpcao),
    }
  }

  async criar(dados: NovoFormulario): Promise<FormularioCriadoInfo> {
    await simularAtraso(600)

    const repetido = formularios.some((f) => normalizar(f.titulo) === normalizar(dados.titulo))
    if (repetido) throw new ErroDeCampo('titulo', 'Já existe um formulário com esse título.')

    const idFormulario = Math.max(0, ...formularios.map((f) => f.idFormulario)) + 1

    formularios.push({
      idFormulario,
      titulo: dados.titulo,
      descricao: dados.descricao,
      status: dados.status,
      quantidadePerguntas: dados.idsPerguntas.length,
      dataCriacao: new Date().toISOString(),
    })
    formularioPerguntas.push(...dados.idsPerguntas.map((idPergunta) => ({ idFormulario, idPergunta })))

    for (const etiqueta of etiquetas) {
      if (dados.idsEtiquetas.includes(etiqueta.idEtiqueta)) etiqueta.idsFormularios.push(idFormulario)
    }

    return { ...dados, idFormulario }
  }

  async obter(idFormulario: number): Promise<FormularioEdicao | null> {
    await simularAtraso()
    const formulario = formularios.find((f) => f.idFormulario === idFormulario)
    if (!formulario) return null
    return {
      idFormulario,
      titulo: formulario.titulo,
      descricao: formulario.descricao,
      status: formulario.status,
      idsPerguntas: perguntasDo(idFormulario),
      idsEtiquetas: etiquetas.filter((e) => e.idsFormularios.includes(idFormulario)).map((e) => e.idEtiqueta),
      quantidadeDisparos: disparosDo(idFormulario),
    }
  }

  async atualizar(idFormulario: number, dados: NovoFormulario): Promise<FormularioCriadoInfo> {
    await simularAtraso(600)
    const formulario = formularios.find((f) => f.idFormulario === idFormulario)
    if (!formulario) throw new ErroDeRegra('Esse formulário não existe mais.')

    const disparado = disparosDo(idFormulario) > 0
    if (disparado && JSON.stringify(perguntasDo(idFormulario)) !== JSON.stringify(dados.idsPerguntas)) {
      throw new ErroDeRegra('Esse formulário já foi disparado. As perguntas e a ordem delas não podem mudar.')
    }
    if (disparado && dados.status === StatusFormulario.Rascunho) {
      throw new ErroDeRegra('Um formulário já disparado não pode voltar para rascunho.')
    }

    const repetido = formularios.some((f) => f.idFormulario !== idFormulario && normalizar(f.titulo) === normalizar(dados.titulo))
    if (repetido) throw new ErroDeCampo('titulo', 'Já existe um formulário com esse título.')

    Object.assign(formulario, {
      titulo: dados.titulo,
      descricao: dados.descricao,
      status: dados.status,
      quantidadePerguntas: dados.idsPerguntas.length,
    })
    removerOnde(formularioPerguntas, (f) => f.idFormulario === idFormulario)
    formularioPerguntas.push(...dados.idsPerguntas.map((idPergunta) => ({ idFormulario, idPergunta })))
    ligarEtiquetas(idFormulario, dados.idsEtiquetas)

    return { ...dados, idFormulario }
  }

  async mudarStatus(idFormulario: number, status: StatusFormulario): Promise<void> {
    await simularAtraso(400)
    const formulario = formularios.find((f) => f.idFormulario === idFormulario)
    if (!formulario) throw new ErroDeRegra('Esse formulário não existe mais.')
    if (status === StatusFormulario.Rascunho && disparosDo(idFormulario) > 0) {
      throw new ErroDeRegra('Um formulário já disparado não pode voltar para rascunho.')
    }
    if (status === StatusFormulario.Publicado && perguntasDo(idFormulario).length === 0) {
      throw new ErroDeRegra('Adicione pelo menos uma pergunta antes de publicar.')
    }
    formulario.status = status
  }

  async excluir(idFormulario: number): Promise<void> {
    await simularAtraso(500)
    if (disparosDo(idFormulario) > 0) {
      throw new ErroDeRegra('Esse formulário já foi disparado e precisa continuar no histórico. Arquive em vez de excluir.')
    }
    removerOnde(formularios, (f) => f.idFormulario === idFormulario)
    removerOnde(formularioPerguntas, (f) => f.idFormulario === idFormulario)
    ligarEtiquetas(idFormulario, [])
  }
}
