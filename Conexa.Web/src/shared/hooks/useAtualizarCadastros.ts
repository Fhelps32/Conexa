import { useQueryClient } from '@tanstack/react-query'

const CADASTROS = ['etiquetas', 'perguntas', 'formularios', 'egressos']

export function useAtualizarCadastros() {
  const queryClient = useQueryClient()
  return () => Promise.all(CADASTROS.map((chave) => queryClient.invalidateQueries({ queryKey: [chave] })))
}
