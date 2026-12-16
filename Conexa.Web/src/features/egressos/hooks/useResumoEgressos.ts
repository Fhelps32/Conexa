import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useResumoEgressos() {
  const { egressos } = useServices()

  return useQuery({
    queryKey: ['egressos', 'resumo'],
    queryFn: () => egressos.obterResumo(),
  })
}
