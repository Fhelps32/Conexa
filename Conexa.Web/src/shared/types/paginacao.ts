export interface PaginaRequest {
  pagina: number
  tamanho: number
}

export interface PaginaResultado<T> {
  itens: T[]
  pagina: number
  tamanho: number
  total: number
  totalPaginas: number
}