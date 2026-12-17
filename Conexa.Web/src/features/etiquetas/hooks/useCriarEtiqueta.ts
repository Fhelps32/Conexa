import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { NovaEtiqueta } from '../types'

export function useCriarEtiqueta() {
  const { etiquetas } = useServices()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dados: NovaEtiqueta) => etiquetas.criar(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['etiquetas'] }),
  })
}
