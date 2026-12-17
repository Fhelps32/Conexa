import { AlignLeft, CircleDot, Gauge, SquareCheck, ToggleLeft, type LucideIcon } from 'lucide-react'
import { TipoPergunta } from '@/domain'

export const ICONE_DO_TIPO: Record<TipoPergunta, LucideIcon> = {
  [TipoPergunta.EscolhaUnica]: CircleDot,
  [TipoPergunta.MultiplaEscolha]: SquareCheck,
  [TipoPergunta.Nota]: Gauge,
  [TipoPergunta.SimNao]: ToggleLeft,
  [TipoPergunta.TextoLivre]: AlignLeft,
}
