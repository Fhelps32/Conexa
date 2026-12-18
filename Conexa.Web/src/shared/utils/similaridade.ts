import { normalizar } from './texto'
import { textoSemFormatacao } from './textoRico'

const PALAVRAS_VAZIAS = new Set([
  'a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'na', 'no', 'nas', 'nos', 'um', 'uma', 'uns', 'umas',
  'que', 'para', 'pra', 'por', 'com', 'se', 'ou', 'ao', 'aos', 'voce', 'sua', 'seu', 'suas', 'seus', 'qual', 'quais',
  'esta', 'foi', 'ja', 'mais', 'como', 'te', 'lhe', 'me',
])

export function palavras(texto: string): string[] {
  return normalizar(textoSemFormatacao(texto))
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 1 && !PALAVRAS_VAZIAS.has(p))
}

function distancia(a: string, b: string, limite: number): number {
  if (Math.abs(a.length - b.length) > limite) return limite + 1
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const atual = [i]
    let menor = i
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1
      atual[j] = Math.min(anterior[j] + 1, atual[j - 1] + 1, anterior[j - 1] + custo)
      menor = Math.min(menor, atual[j])
    }
    if (menor > limite) return limite + 1
    anterior = atual
  }
  return anterior[b.length]
}

function tolerancia(palavra: string): number {
  if (palavra.length <= 3) return 0
  if (palavra.length <= 6) return 1
  return 2
}

function mesmaRaiz(a: string, b: string): boolean {
  const tamanho = Math.min(a.length, b.length)
  return tamanho >= 5 && a.slice(0, tamanho - 1) === b.slice(0, tamanho - 1)
}

export function palavrasParecidas(a: string, b: string): boolean {
  if (a === b) return true
  if (mesmaRaiz(a, b)) return true
  const limite = Math.min(tolerancia(a), tolerancia(b))
  return limite > 0 && distancia(a, b, limite) <= limite
}

export function pontuarBusca(termo: string, texto: string): number {
  const buscadas = normalizar(termo).split(/[^a-z0-9]+/).filter(Boolean)
  if (buscadas.length === 0) return 1
  const doTexto = normalizar(textoSemFormatacao(texto)).split(/[^a-z0-9]+/).filter(Boolean)

  let total = 0
  for (const [indice, buscada] of buscadas.entries()) {
    const ultima = indice === buscadas.length - 1
    let melhor = 0
    for (const palavra of doTexto) {
      if (palavra === buscada) melhor = 1
      else if (palavra.startsWith(buscada) && (ultima || buscada.length >= 4)) melhor = Math.max(melhor, 0.9)
      else if (buscada.length >= 4 && palavrasParecidas(buscada, palavra.slice(0, Math.max(buscada.length, palavra.length)))) melhor = Math.max(melhor, 0.7)
      else if (ultima && buscada.length >= 4 && palavrasParecidas(buscada, palavra.slice(0, buscada.length))) melhor = Math.max(melhor, 0.6)
    }
    if (melhor === 0) return 0
    total += melhor
  }
  return total / buscadas.length
}

export function similaridade(a: string, b: string): number {
  const pa = [...new Set(palavras(a))]
  const pb = [...new Set(palavras(b))]
  if (pa.length === 0 || pb.length === 0) return 0
  const iguais = pa.filter((x) => pb.some((y) => palavrasParecidas(x, y))).length
  return (2 * iguais) / (pa.length + pb.length)
}
