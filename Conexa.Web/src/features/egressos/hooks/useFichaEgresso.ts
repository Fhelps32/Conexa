import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useFichaEgresso(idPessoa: number | undefined) {
  const { egressos } = useServices()

  return useQuery({
    queryKey: ['egressos', 'ficha', idPessoa],
    queryFn: () => egressos.obterFicha(idPessoa!),
    enabled: idPessoa !== undefined,
  })
}
