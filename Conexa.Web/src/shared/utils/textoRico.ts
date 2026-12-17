export type Marcacao = 'negrito' | 'italico' | 'sublinhado' | 'riscado'

export type NoTextoRico = string | { marcacao: Marcacao; filhos: NoTextoRico[] }

export const MARCADORES: Record<Marcacao, string> = {
  negrito: '**',
  sublinhado: '__',
  riscado: '~~',
  italico: '*',
}

const ORDEM: Marcacao[] = ['negrito', 'sublinhado', 'riscado', 'italico']

function marcacaoEm(texto: string, posicao: number): Marcacao | undefined {
  return ORDEM.find((m) => texto.startsWith(MARCADORES[m], posicao))
}

function fechamento(texto: string, marcador: string, inicio: number): number {
  let posicao = texto.indexOf(marcador, inicio)
  while (posicao !== -1) {
    const ehNegrito = marcador === '*' && (texto[posicao + 1] === '*' || texto[posicao - 1] === '*')
    if (!ehNegrito) return posicao
    posicao = texto.indexOf(marcador, posicao + 2)
  }
  return -1
}

export function lerTextoRico(texto: string): NoTextoRico[] {
  const nos: NoTextoRico[] = []
  let solto = ''
  let i = 0

  while (i < texto.length) {
    const marcacao = marcacaoEm(texto, i)
    if (marcacao) {
      const marcador = MARCADORES[marcacao]
      const fim = fechamento(texto, marcador, i + marcador.length)
      if (fim > i + marcador.length) {
        if (solto) nos.push(solto)
        solto = ''
        nos.push({ marcacao, filhos: lerTextoRico(texto.slice(i + marcador.length, fim)) })
        i = fim + marcador.length
        continue
      }
    }
    solto += texto[i]
    i++
  }

  if (solto) nos.push(solto)
  return nos
}

function semFormatacao(nos: NoTextoRico[]): string {
  return nos.map((no) => (typeof no === 'string' ? no : semFormatacao(no.filhos))).join('')
}

export function textoSemFormatacao(texto: string): string {
  return semFormatacao(lerTextoRico(texto))
}
