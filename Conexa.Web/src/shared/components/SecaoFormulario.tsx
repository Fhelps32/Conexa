import type { CSSProperties, ReactNode } from 'react'

interface SecaoFormularioProps {
  numero: number
  titulo: string
  descricao?: string
  cor: string
  children: ReactNode
}

export function SecaoFormulario({ numero, titulo, descricao, cor, children }: SecaoFormularioProps) {
  return (
    <section
      className="entrar papel relative overflow-hidden rounded-xl border border-borda shadow-cartao"
      style={{ '--ordem': numero, '--cor-secao': cor } as CSSProperties}
      aria-labelledby={`secao-${numero}`}
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-(--cor-secao)" aria-hidden="true" />
      <header className="flex items-start gap-3 border-b border-dashed border-borda-forte px-6 pt-5 pb-4">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--cor-secao) font-mono text-xs font-semibold text-estojo-escuro">
          {numero}
        </span>
        <div>
          <h2 id={`secao-${numero}`} className="font-semibold text-aero-800">
            {titulo}
          </h2>
          {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
        </div>
      </header>
      <div className="space-y-6 px-6 py-5">{children}</div>
    </section>
  )
}
