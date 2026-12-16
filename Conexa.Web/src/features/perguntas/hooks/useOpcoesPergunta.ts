import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useOpcoesPergunta() {
  const { perguntas } = useServices()

  return useQuery({
    queryKey: ['perguntas', 'opcoes'],
    queryFn: () => perguntas.obterOpcoes(),
  })
}
