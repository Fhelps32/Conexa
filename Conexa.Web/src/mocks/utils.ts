import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'

export function simularAtraso(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function paginar<T>(itens: T[], { pagina, tamanho }: PaginaRequest): PaginaResultado<T> {
  const inicio = (pagina - 1) * tamanho
  return {
    itens: itens.slice(inicio, inicio + tamanho),
    pagina,
    tamanho,
    total: itens.length,
    totalPaginas: Math.max(1, Math.ceil(itens.length / tamanho)),
  }
}

export function removerOnde<T>(lista: T[], condicao: (item: T) => boolean): void {
  for (let i = lista.length - 1; i >= 0; i--) {
    if (condicao(lista[i])) lista.splice(i, 1)
  }
}

export function substituirIds(lista: number[], novos: number[]): void {
  lista.splice(0, lista.length, ...novos)
}
