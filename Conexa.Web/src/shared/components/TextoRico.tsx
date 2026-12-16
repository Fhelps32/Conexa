import { Fragment, type ReactNode } from 'react'
import { lerTextoRico, type NoTextoRico } from '@/shared/utils/textoRico'

function comQuebras(texto: string): ReactNode {
  const linhas = texto.split('\n')
  return linhas.map((linha, i) => (
    <Fragment key={i}>
      {linha}
      {i < linhas.length - 1 && <br />}
    </Fragment>
  ))
}

function desenhar(nos: NoTextoRico[]): ReactNode {
  return nos.map((no, i) => {
    if (typeof no === 'string') return <Fragment key={i}>{comQuebras(no)}</Fragment>
    const filhos = desenhar(no.filhos)
    switch (no.marcacao) {
      case 'negrito':
        return <strong key={i} className="font-semibold">{filhos}</strong>
      case 'italico':
        return <em key={i}>{filhos}</em>
      case 'sublinhado':
        return <u key={i} className="underline-offset-2">{filhos}</u>
      case 'riscado':
        return <s key={i}>{filhos}</s>
    }
  })
}

export function TextoRico({ texto }: { texto: string }) {
  return <>{desenhar(lerTextoRico(texto))}</>
}
