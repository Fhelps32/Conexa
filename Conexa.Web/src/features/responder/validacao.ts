import { TipoPergunta } from '@/domain'
import type { ErrosRespostas, PerguntaParaResponder, RascunhoRespostas, RespostaDoEgresso } from './types'

export const LIMITE_TEXTO_LIVRE = 2000

type ResultadoValidacao = { valido: true; respostas: RespostaDoEgresso[] } | { valido: false; erros: ErrosRespostas }

export function estaRespondida(pergunta: PerguntaParaResponder, resposta: RespostaDoEgresso | undefined): boolean {
  if (!resposta) return false
  switch (pergunta.tipo) {
    case TipoPergunta.EscolhaUnica:
    case TipoPergunta.MultiplaEscolha:
      return (resposta.indicesOpcoes?.length ?? 0) > 0
    case TipoPergunta.Nota:
      return resposta.valorNumero !== undefined
    case TipoPergunta.SimNao:
      return resposta.valorBooleano !== undefined
    default:
      return (resposta.valorTexto ?? '').trim().length > 0
  }
}

export function validarRespostas(perguntas: PerguntaParaResponder[], rascunho: RascunhoRespostas): ResultadoValidacao {
  const erros: ErrosRespostas = {}
  const respostas: RespostaDoEgresso[] = []

  for (const pergunta of perguntas) {
    const resposta = rascunho[pergunta.idPergunta]
    const respondida = estaRespondida(pergunta, resposta)

    if (!respondida) {
      if (pergunta.obrigatoria) erros[pergunta.idPergunta] = 'Esta pergunta é obrigatória.'
      continue
    }

    if (pergunta.tipo === TipoPergunta.TextoLivre) {
      const texto = (resposta.valorTexto ?? '').trim()
      if (texto.length > LIMITE_TEXTO_LIVRE) {
        erros[pergunta.idPergunta] = `Use no máximo ${LIMITE_TEXTO_LIVRE} caracteres.`
        continue
      }
      respostas.push({ idPergunta: pergunta.idPergunta, valorTexto: texto })
      continue
    }

    respostas.push(resposta)
  }

  if (Object.keys(erros).length > 0) return { valido: false, erros }
  return { valido: true, respostas }
}
