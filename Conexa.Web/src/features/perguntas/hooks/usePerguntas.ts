import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { PaginaRequest } from '@/shared/types/paginacao'
import type { FiltroPerguntas } from '../types'

export function usePerguntas(filtro: FiltroPerguntas, pagina: PaginaRequest) {
  const { perguntas } = useServices()

  return useQuery({
    queryKey: ['perguntas', 'lista', filtro, pagina],
    queryFn: () => perguntas.listar(filtro, pagina),
    placeholderData: keepPreviousData,
  })
}
