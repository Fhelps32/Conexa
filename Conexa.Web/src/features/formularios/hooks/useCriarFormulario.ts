import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { NovoFormulario } from '../types'

export function useCriarFormulario() {
  const { formularios } = useServices()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dados: NovoFormulario) => formularios.criar(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formularios'] })
      queryClient.invalidateQueries({ queryKey: ['perguntas'] })
      queryClient.invalidateQueries({ queryKey: ['etiquetas'] })
    },
  })
}
