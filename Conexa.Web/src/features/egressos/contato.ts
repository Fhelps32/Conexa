import type { StatusContato } from './types'

export const rotuloContato: Record<StatusContato, string> = {
  semContato: 'Sem contato',
  aguardando: 'Aguardando resposta',
  respondeu: 'Respondeu',
}
