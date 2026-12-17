import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useResumoPerguntas() {
  const { perguntas } = useServices()

  return useQuery({
    queryKey: ['perguntas', 'resumo'],
    queryFn: () => perguntas.obterResumo(),
  })
}
