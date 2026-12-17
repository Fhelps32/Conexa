import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useResumoFormularios() {
  const { formularios } = useServices()

  return useQuery({
    queryKey: ['formularios', 'resumo'],
    queryFn: () => formularios.obterResumo(),
  })
}
