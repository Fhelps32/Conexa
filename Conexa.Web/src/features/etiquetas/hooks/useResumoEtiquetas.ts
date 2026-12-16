import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useResumoEtiquetas() {
  const { etiquetas } = useServices()

  return useQuery({
    queryKey: ['etiquetas', 'resumo'],
    queryFn: () => etiquetas.obterResumo(),
  })
}
