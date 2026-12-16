import { Layers, Target } from 'lucide-react'
import { rotuloTipoEtiqueta, TipoEtiqueta } from '@/domain'

export function TipoEtiquetaBadge({ tipo }: { tipo: TipoEtiqueta }) {
  const Icone = tipo === TipoEtiqueta.Generica ? Layers : Target

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-borda-forte bg-white px-2 py-0.5 text-xs text-aero-800">
      <Icone size={13} aria-hidden="true" />
      {rotuloTipoEtiqueta[tipo]}
    </span>
  )
}
