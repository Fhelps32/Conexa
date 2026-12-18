import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { gerarCsv } from '@/shared/utils/csv'
import { media, percentual, rotuloDaContagem, semMarcacao } from './formatos'
import type { ResultadoFormulario, TabelaAnonima } from './types'

export function csvDoResumo(resultado: ResultadoFormulario, recorte: string): string {
  const { participacao } = resultado
  const linhas: (string | number)[][] = [
    ['Formulário', resultado.titulo],
    ['Recorte', recorte],
    ['Enviados', participacao.enviados],
    ['Receberam', participacao.entregues],
    ['Responderam', participacao.respondidos],
    ['Taxa de resposta', percentual(participacao.respondidos, participacao.entregues)],
    [],
    ['Pergunta', 'Tipo', 'Resposta', 'Quantidade', 'Percentual'],
  ]

  for (const pergunta of resultado.perguntas) {
    const texto = semMarcacao(pergunta.texto)
    const tipo = rotuloTipoPergunta[pergunta.tipo]
    if (pergunta.tipo === TipoPergunta.TextoLivre) {
      for (const comentario of pergunta.textos) linhas.push([texto, tipo, comentario, '', ''])
      continue
    }
    pergunta.contagens.forEach((contagem, indice) =>
      linhas.push([texto, tipo, rotuloDaContagem(pergunta, contagem.rotulo, indice), contagem.quantidade, percentual(contagem.quantidade, pergunta.respondidas)]),
    )
    if (pergunta.media !== undefined) linhas.push([texto, tipo, 'Média', media(pergunta.media), ''])
  }

  return gerarCsv(linhas)
}

export function csvDasRespostas(tabela: TabelaAnonima): string {
  return gerarCsv([tabela.colunas, ...tabela.linhas])
}
