import { useMutation, useQuery } from '@tanstack/react-query'
import type { StatusFormulario } from '@/domain'
import { useServices } from '@/app/services/useServices'
import { useAtualizarCadastros } from '@/shared/hooks/useAtualizarCadastros'
import type { NovoFormulario } from '../types'

export function useFormulario(id: number | undefined) {
  const { formularios } = useServices()

  return useQuery({
    queryKey: ['formularios', 'edicao', id],
    queryFn: () => formularios.obter(id!),
    enabled: id !== undefined,
    staleTime: 0,
  })
}

export function useAtualizarFormulario() {
  const { formularios } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: NovoFormulario }) => formularios.atualizar(id, dados),
    onSuccess: atualizarCadastros,
  })
}

export function useExcluirFormulario() {
  const { formularios } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: (id: number) => formularios.excluir(id),
    onSuccess: atualizarCadastros,
  })
}

export function useMudarStatusFormulario() {
  const { formularios } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: StatusFormulario }) => formularios.mudarStatus(id, status),
    onSuccess: atualizarCadastros,
  })
}
