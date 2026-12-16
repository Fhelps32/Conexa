import { cursos, etiquetas, perguntas } from '@/mocks/db'
import { simularAtraso } from '@/mocks/utils'
import { ErroDeCampo } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type { NovaPergunta, OpcoesPergunta, PerguntaCriadaInfo } from '../types'
import type { PerguntasService } from './PerguntasService'

export class PerguntasMockService implements PerguntasService {
  async obterOpcoes(): Promise<OpcoesPergunta> {
    await simularAtraso()

    return {
      etiquetas: etiquetas.map((e) => ({
        idEtiqueta: e.idEtiqueta,
        titulo: e.titulo,
        cor: e.cor,
        tipo: e.tipo,
        nomesCursos: cursos.filter((c) => e.idsCursos.includes(c.idCurso)).map((c) => c.nome),
      })),
    }
  }

  async criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo> {
    await simularAtraso(600)

    const chave = normalizar(textoSemFormatacao(dados.texto))
    const repetida = perguntas.some((p) => normalizar(textoSemFormatacao(p.texto)) === chave)
    if (repetida) throw new ErroDeCampo('texto', 'Já existe uma pergunta com esse enunciado.')

    const idPergunta = Math.max(0, ...perguntas.map((p) => p.idPergunta)) + 1
    perguntas.push({ idPergunta, texto: dados.texto, tipo: dados.tipo })

    for (const etiqueta of etiquetas) {
      if (dados.idsEtiquetas.includes(etiqueta.idEtiqueta)) etiqueta.idsPerguntas.push(idPergunta)
    }

    return { ...dados, idPergunta }
  }
}
