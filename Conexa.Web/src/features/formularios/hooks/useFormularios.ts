import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { PaginaRequest } from '@/shared/types/paginacao'
import type { FiltroFormularios } from '../types'

export function useFormularios(filtro: FiltroFormularios, pagina: PaginaRequest) {
  const { formularios } = useServices()

  return useQuery({
    queryKey: ['formularios', 'lista', filtro, pagina],
    queryFn: () => formularios.listar(filtro, pagina),
    placeholderData: keepPreviousData,
  })
}
