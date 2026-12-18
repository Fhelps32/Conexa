import { ChartColumn, ClipboardList, GraduationCap, MessageCircleQuestionMark, Send, Tags, type LucideIcon } from 'lucide-react'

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
    abas: [{ caminho: '/egressos/lista', titulo: 'Lista' }],
  },
  {
    caminho: '/perguntas',
    titulo: 'Perguntas',
    icone: MessageCircleQuestionMark,
    abas: [
      { caminho: '/perguntas/lista', titulo: 'Lista' },
      { caminho: '/perguntas/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/formularios',
    titulo: 'Formulários',
    icone: ClipboardList,
    abas: [
      { caminho: '/formularios/lista', titulo: 'Lista' },
      { caminho: '/formularios/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/disparos',
    titulo: 'Disparos',
    icone: Send,
    abas: [
      { caminho: '/disparos/lista', titulo: 'Lista' },
      { caminho: '/disparos/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/etiquetas',
    titulo: 'Etiquetas',
    icone: Tags,
    abas: [
      { caminho: '/etiquetas/lista', titulo: 'Lista' },
      { caminho: '/etiquetas/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/resultados',
    titulo: 'Resultados',
    icone: ChartColumn,
    abas: [{ caminho: '/resultados', titulo: 'Formulários' }],
  },
]

export function secaoDoCaminho(caminho: string): Secao | undefined {
  return secoes.find((secao) => caminho.startsWith(secao.caminho))
}
