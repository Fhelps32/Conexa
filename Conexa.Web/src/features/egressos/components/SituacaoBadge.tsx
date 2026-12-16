import { rotuloSituacao, type Situacao } from '@/domain'

const estiloPorSituacao: Record<Situacao, string> = {
  1: 'bg-ok-fundo text-ok',
  2: 'bg-info-fundo text-info',
  3: 'bg-alerta-fundo text-alerta',
  4: 'bg-neutro-fundo text-neutro',
  5: 'bg-perigo-fundo text-perigo',
}

export function SituacaoBadge({ situacao }: { situacao: Situacao }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${estiloPorSituacao[situacao]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {rotuloSituacao[situacao]}
    </span>
  )
}
