import { rotuloTipoPergunta, type TipoPergunta } from '@/domain'
import { ICONE_DO_TIPO } from './iconesTipo'

export function TipoPerguntaBadge({ tipo }: { tipo: TipoPergunta }) {
  const Icone = ICONE_DO_TIPO[tipo]

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-borda-forte bg-white px-2 py-0.5 text-xs whitespace-nowrap text-aero-800">
      <Icone size={13} aria-hidden="true" />
      {rotuloTipoPergunta[tipo]}
    </span>
  )
}
