import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useOpcoesEtiqueta() {
  const { etiquetas } = useServices()

  return useQuery({
    queryKey: ['etiquetas', 'opcoes'],
    queryFn: () => etiquetas.obterOpcoes(),
    staleTime: 5 * 60_000,
  })
}
