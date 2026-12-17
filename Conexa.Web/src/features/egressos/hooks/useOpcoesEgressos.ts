import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useOpcoesEgressos() {
  const { egressos } = useServices()

  return useQuery({
    queryKey: ['egressos', 'opcoes'],
    queryFn: () => egressos.obterOpcoes(),
  })
}
