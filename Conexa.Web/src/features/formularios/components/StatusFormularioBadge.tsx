import { Archive, FilePen, Send } from 'lucide-react'
import { rotuloStatusFormulario, StatusFormulario } from '@/domain'

const ESTILO: Record<StatusFormulario, { classe: string; Icone: typeof Send }> = {
  [StatusFormulario.Rascunho]: { classe: 'border-pasta-300 bg-pasta-50 text-pasta-700', Icone: FilePen },
  [StatusFormulario.Publicado]: { classe: 'border-ok/40 bg-ok-fundo text-ok', Icone: Send },
  [StatusFormulario.Arquivado]: { classe: 'border-borda-forte bg-papel-3 text-texto-suave', Icone: Archive },
}

export function StatusFormularioBadge({ status }: { status: StatusFormulario }) {
  const { classe, Icone } = ESTILO[status]

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classe}`}>
      <Icone size={12} aria-hidden="true" />
      {rotuloStatusFormulario[status]}
    </span>
  )
}
