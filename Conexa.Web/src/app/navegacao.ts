import { ClipboardList, GraduationCap, MessageCircleQuestionMark, Send, type LucideIcon } from 'lucide-react'

export interface Aba {
  caminho: string
  titulo: string
}

export interface Secao {
  caminho: string
  titulo: string
  icone: LucideIcon
  abas: Aba[]
}

export const secoes: Secao[] = [
  {
    caminho: '/egressos',
    titulo: 'Egressos',
    icone: GraduationCap,
    abas: [
      { caminho: '/egressos/lista', titulo: 'Lista' },
      { caminho: '/egressos/cargas', titulo: 'Cargas' },
    ],
  },
  {
    caminho: '/perguntas',
    titulo: 'Perguntas',
    icone: MessageCircleQuestionMark,
    abas: [
      { caminho: '/perguntas/banco', titulo: 'Banco de perguntas' },
      { caminho: '/perguntas/nova', titulo: 'Nova pergunta' },
    ],
  },
  {
    caminho: '/formularios',
    titulo: 'Formulários',
    icone: ClipboardList,
    abas: [
      { caminho: '/formularios/rascunhos', titulo: 'Rascunhos' },
      { caminho: '/formularios/publicados', titulo: 'Publicados' },
      { caminho: '/formularios/arquivados', titulo: 'Arquivados' },
    ],
  },
  {
    caminho: '/disparos',
    titulo: 'Disparos',
    icone: Send,
    abas: [
      { caminho: '/disparos/andamento', titulo: 'Em andamento' },
      { caminho: '/disparos/historico', titulo: 'Histórico' },
      { caminho: '/disparos/novo', titulo: 'Novo disparo' },
    ],
  },
]

export function secaoDoCaminho(caminho: string): Secao | undefined {
  return secoes.find((secao) => caminho.startsWith(secao.caminho))
}