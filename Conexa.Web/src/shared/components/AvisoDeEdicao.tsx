import type { ReactNode } from 'react'
import { Info, Lock } from 'lucide-react'

interface AvisoDeEdicaoProps {
  travado?: boolean
  children: ReactNode
}

export function AvisoDeEdicao({ travado, children }: AvisoDeEdicaoProps) {
  const Icone = travado ? Lock : Info
  return (
    <div
      className={`flex gap-3 rounded-lg border p-3.5 text-sm ${
        travado ? 'border-pasta-300 bg-pasta-50 text-pasta-700' : 'border-aero-200 bg-info-fundo text-aero-800'
      }`}
    >
      <Icone size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">{children}</div>
    </div>
  )
}
