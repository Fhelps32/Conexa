import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { PaginaRequest } from '@/shared/types/paginacao'
import type { FiltroEgressos } from '../types'

export function useEgressos(filtro: FiltroEgressos, pagina: PaginaRequest) {
  const { egressos } = useServices()

  return useQuery({
    queryKey: ['egressos', 'lista', filtro, pagina],
    queryFn: () => egressos.listar(filtro, pagina),
    placeholderData: keepPreviousData,
  })
}
