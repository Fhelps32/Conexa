import { TipoPergunta } from '@/domain'
import { normalizar } from '@/shared/utils/texto'
import type { ResultadoPergunta } from './types'

const formatoPercentual = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
const formatoMedia = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function percentual(parte: number, total: number): string {
  return formatoPercentual.format(total ? parte / total : 0)
}

export function media(valor: number): string {
  return formatoMedia.format(valor)
}

export function semMarcacao(texto: string): string {
  return texto.replace(/\*\*|__|\*|_/g, '')
}

export function rotuloDaContagem(pergunta: ResultadoPergunta, rotulo: string, indice: number): string {
  if (pergunta.tipo !== TipoPergunta.Nota || !pergunta.escala) return rotulo
  if (indice === 0 && pergunta.escala.rotuloMinimo) return `${rotulo} · ${pergunta.escala.rotuloMinimo}`
  if (indice === pergunta.contagens.length - 1 && pergunta.escala.rotuloMaximo) return `${rotulo} · ${pergunta.escala.rotuloMaximo}`
  return rotulo
}

export function nomeDoArquivo(prefixo: string, titulo: string): string {
  const slug = normalizar(titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${prefixo}-${slug}-${new Date().toISOString().slice(0, 10)}.csv`
}
