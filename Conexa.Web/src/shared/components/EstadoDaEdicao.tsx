import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, FileQuestion } from 'lucide-react'

export function EdicaoCarregando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Carregando">
      <div className="h-8 w-72 animate-pulse rounded bg-papel-3" />
      <div className="h-56 animate-pulse rounded-xl bg-papel-3" />
      <div className="h-40 animate-pulse rounded-xl bg-papel-3" />
    </div>
  )
}

interface EdicaoNaoEncontradaProps {
  mensagem: string
  voltarPara: string
}

export function EdicaoNaoEncontrada({ mensagem, voltarPara }: EdicaoNaoEncontradaProps) {
  return (
    <div className="papel mx-auto max-w-md rounded-xl border border-borda p-8 text-center shadow-cartao">
      <FileQuestion size={32} className="mx-auto text-texto-suave" aria-hidden="true" />
      <p className="mt-3 font-medium text-aero-800">{mensagem}</p>
      <p className="mt-1 text-sm text-texto-suave">Pode ter sido excluído por outra pessoa.</p>
      <Link to={voltarPara} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-aero-600 underline underline-offset-2">
        <ArrowLeft size={15} aria-hidden="true" />
        Voltar para a lista
      </Link>
    </div>
  )
}

interface CabecalhoDaEdicaoProps {
  rotulo: string
  titulo: string
  descricao: string
  voltarPara: string
  extra?: ReactNode
}

export function CabecalhoDaEdicao({ rotulo, titulo, descricao, voltarPara, extra }: CabecalhoDaEdicaoProps) {
  return (
    <header>
      <Link to={voltarPara} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-aero-600 hover:text-aero-800">
        <ArrowLeft size={15} aria-hidden="true" />
        Voltar para a lista
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <span className="rotulo">{rotulo}</span>
        {extra}
      </div>
      <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">{titulo}</h1>
      <p className="mt-1 max-w-2xl text-sm text-texto-suave">{descricao}</p>
    </header>
  )
}
