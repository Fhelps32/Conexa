import type { CSSProperties } from 'react'
import { corDaDivisoria } from '@/app/layout/useAbaAtiva'
import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { TextoRico } from '@/shared/components/TextoRico'
import { media, percentual, rotuloDaContagem } from '../formatos'
import type { ResultadoPergunta } from '../types'
import { BarrasDeContagem } from './BarrasDeContagem'
import { ComentariosLivres } from './ComentariosLivres'

interface CartaoDoResultadoProps {
  pergunta: ResultadoPergunta
  numero: number
  respondentes: number
}

export function CartaoDoResultado({ pergunta, numero, respondentes }: CartaoDoResultadoProps) {
  const textoLivre = pergunta.tipo === TipoPergunta.TextoLivre

  function corpo() {
    if (pergunta.respondidas === 0) return <p className="text-sm text-texto-suave">Ninguém respondeu esta pergunta neste recorte.</p>
    if (textoLivre) return <ComentariosLivres textos={pergunta.textos} />

    return (
      <div className="space-y-4">
        {pergunta.media !== undefined && pergunta.escala && (
          <p className="flex items-baseline gap-2">
            <span className="text-[2rem] leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{media(pergunta.media)}</span>
            <span className="text-sm text-texto-suave">
              de média, numa escala de {pergunta.escala.minimo} a {pergunta.escala.maximo}
            </span>
          </p>
        )}
        <BarrasDeContagem
          contagens={pergunta.contagens}
          total={pergunta.respondidas}
          rotulo={(contagem, indice) => rotuloDaContagem(pergunta, contagem.rotulo, indice)}
        />
        {pergunta.tipo === TipoPergunta.MultiplaEscolha && (
          <p className="text-xs text-texto-suave">Cada pessoa pode marcar mais de uma opção, então os percentuais somam mais de 100%.</p>
        )}
      </div>
    )
  }

  return (
    <section
      className={`entrar papel relative overflow-hidden rounded-xl border border-borda shadow-cartao ${textoLivre ? 'xl:col-span-2' : ''}`}
      style={{ '--ordem': numero, '--cor-secao': corDaDivisoria(numero - 1) } as CSSProperties}
      aria-labelledby={`resultado-${pergunta.idPergunta}`}
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-(--cor-secao)" aria-hidden="true" />
      <header className="flex items-start gap-3 border-b border-dashed border-borda-forte px-6 pt-5 pb-4">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--cor-secao) font-mono text-xs font-semibold text-estojo-escuro">
          {numero}
        </span>
        <div className="min-w-0">
          <h2 id={`resultado-${pergunta.idPergunta}`} className="leading-snug font-semibold text-aero-800">
            <TextoRico texto={pergunta.texto} />
          </h2>
          <p className="mt-1 text-xs text-texto-suave">
            {rotuloTipoPergunta[pergunta.tipo]} · {pergunta.respondidas} de {respondentes} responderam
            {!pergunta.obrigatoria && ` (${percentual(pergunta.respondidas, respondentes)})`}
          </p>
        </div>
      </header>
      <div className="px-6 py-5">{corpo()}</div>
    </section>
  )
}
