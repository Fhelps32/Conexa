import { useLocation } from 'react-router'

export interface Destaque {
  idDestaque: number
  rotulo: string
  mensagem?: string
}

export function useDestaque(): Destaque | undefined {
  const { state } = useLocation()
  const destaque = state as Partial<Destaque> | null
  if (!destaque || destaque.idDestaque === undefined) return undefined
  return { idDestaque: destaque.idDestaque, rotulo: destaque.rotulo ?? 'Nova', mensagem: destaque.mensagem }
}
