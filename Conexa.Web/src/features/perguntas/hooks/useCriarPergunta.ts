import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { NovaPergunta } from '../types'

export function useCriarPergunta() {
  const { perguntas } = useServices()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dados: NovaPergunta) => perguntas.criar(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perguntas'] })
      queryClient.invalidateQueries({ queryKey: ['etiquetas'] })
      queryClient.invalidateQueries({ queryKey: ['formularios'] })
    },
  })
}
