import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { PaginaRequest } from '@/shared/types/paginacao'
import type { FiltroEtiquetas } from '../types'

export function useEtiquetas(filtro: FiltroEtiquetas, pagina: PaginaRequest) {
  const { etiquetas } = useServices()

  return useQuery({
    queryKey: ['etiquetas', 'lista', filtro, pagina],
    queryFn: () => etiquetas.listar(filtro, pagina),
    placeholderData: keepPreviousData,
  })
}
