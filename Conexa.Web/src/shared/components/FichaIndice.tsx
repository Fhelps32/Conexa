import type { CSSProperties, ReactNode } from 'react'

interface FichaIndiceProps {
  rotulo: string
  valor: ReactNode
  detalhe?: string
  cor: string
  ordem?: number
}

const INCLINACOES = [-0.8, 0.6, -0.4, 0.9]

export function FichaIndice({ rotulo, valor, detalhe, cor, ordem = 0 }: FichaIndiceProps) {
  const estilo = {
    '--cor-ficha': cor,
    '--ordem': ordem,
    '--inclinacao': `${INCLINACOES[ordem % INCLINACOES.length]}deg`,
  } as CSSProperties

  return (
    <div style={estilo} className="entrar">
      <div className="ficha-pautada relative overflow-hidden rounded-md border border-borda px-4 pt-4 pb-3 shadow-cartao transition-transform duration-200 rotate-(--inclinacao) hover:-translate-y-1 hover:rotate-0 hover:shadow-papel">
        <span className="absolute inset-x-0 top-0 h-1.5 bg-(--cor-ficha)" aria-hidden="true" />
        <p className="font-mono text-[0.68rem] tracking-[0.1em] text-texto-suave uppercase">{rotulo}</p>
        <p className="mt-1.5 text-[1.85rem] leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{valor}</p>
        {detalhe && <p className="mt-2 text-xs text-texto-suave">{detalhe}</p>}
      </div>
    </div>
  )
}
