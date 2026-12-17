import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useOpcoesFormulario() {
  const { formularios } = useServices()

  return useQuery({
    queryKey: ['formularios', 'opcoes'],
    queryFn: () => formularios.obterOpcoes(),
  })
}
