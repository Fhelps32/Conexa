import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { ChartColumn, ShieldCheck } from 'lucide-react'
import { StatusFormularioBadge } from '@/features/formularios/components/StatusFormularioBadge'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { percentual } from '../formatos'
import { useListaDeResultados } from '../hooks/useResultados'

const COLUNAS = ['Formulário', 'Status', 'Disparos', 'Responderam', 'Taxa de resposta', 'Ações']

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

export function ListaResultadosPage() {
  const { data, isPending, isError } = useListaDeResultados()
  const itens = data ?? []
  const entregues = itens.reduce((soma, item) => soma + item.entregues, 0)
  const respondidos = itens.reduce((soma, item) => soma + item.respondidos, 0)

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Resultados</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Resultados dos formulários</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-texto-suave">
          <ShieldCheck size={15} className="shrink-0 text-ok" aria-hidden="true" />
          As respostas são anônimas: aqui só aparecem totais, nunca o que cada pessoa respondeu.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FichaIndice rotulo="Formulários" valor={data ? itens.length : '—'} detalhe="já disparados" cor="var(--color-div-3)" ordem={0} />
        <FichaIndice rotulo="Receberam" valor={data ? entregues : '—'} detalhe="envios que chegaram" cor="var(--color-div-6)" ordem={1} />
        <FichaIndice rotulo="Responderam" valor={data ? respondidos : '—'} detalhe="respostas recebidas" cor="var(--color-div-4)" ordem={2} />
        <FichaIndice
          rotulo="Taxa geral"
          valor={data ? percentual(respondidos, entregues) : '—'}
          detalhe="de quem recebeu"
          cor="var(--color-div-2)"
          ordem={3}
        />
      </div>

      <div className="pilha entrar rounded-lg" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="papel overflow-x-auto rounded-lg border border-borda shadow-cartao">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-borda bg-papel-2 text-left">
                {COLUNAS.map((coluna, i) => (
                  <th
                    key={coluna}
                    className={`px-4 py-2.5 font-mono text-[0.68rem] font-medium tracking-[0.1em] text-texto-suave uppercase ${i === 2 || i === 3 ? 'text-center' : ''} ${coluna === 'Ações' ? 'sr-only' : ''}`}
                  >
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isPending &&
                Array.from({ length: 3 }, (_, i) => (
                  <tr key={i} className="border-b border-borda last:border-0">
                    <td colSpan={COLUNAS.length} className="px-4 py-4">
                      <div className="h-5 w-2/3 animate-pulse rounded bg-papel-3" />
                    </td>
                  </tr>
                ))}

              {isError && (
                <tr>
                  <td colSpan={COLUNAS.length} className="px-4 py-8 text-center text-perigo">
                    Não foi possível carregar os resultados.
                  </td>
                </tr>
              )}

              {data && !itens.length && (
                <tr>
                  <td colSpan={COLUNAS.length} className="px-4 py-10 text-center text-texto-suave">
                    Nenhum formulário foi disparado ainda. Os resultados aparecem aqui depois do primeiro disparo.
                  </td>
                </tr>
              )}

              {itens.map((item, indice) => (
                <tr
                  key={item.idFormulario}
                  style={{ '--ordem': indice } as CSSProperties}
                  className="entrar-linha border-b border-borda transition-colors last:border-0 hover:bg-pasta-100/60"
                >
                  <td className="max-w-md px-4 py-3">
                    <Link to={`/resultados/${item.idFormulario}`} className="font-medium leading-snug text-aero-800 hover:underline">
                      {item.titulo}
                    </Link>
                    <p className="mt-0.5 text-xs text-texto-suave">Último disparo em {formatoData.format(new Date(item.ultimoDisparo))}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusFormularioBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-texto tabular-nums">{item.quantidadeDisparos}</td>
                  <td className="px-4 py-3 text-center whitespace-nowrap text-texto-suave tabular-nums">
                    <strong className="font-medium text-texto">{item.respondidos}</strong> de {item.entregues}
                  </td>
                  <td className="min-w-44 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-papel-3" aria-hidden="true">
                        <div
                          className="h-full rounded-full bg-aero-600"
                          style={{ width: `${item.entregues ? (item.respondidos / item.entregues) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-medium text-aero-800 tabular-nums">{percentual(item.respondidos, item.entregues)}</span>
                    </div>
                  </td>
                  <td className="w-px px-3 py-2.5">
                    <Link
                      to={`/resultados/${item.idFormulario}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-borda-forte bg-white px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-aero-800 transition-colors hover:border-aero-400"
                    >
                      <ChartColumn size={14} aria-hidden="true" />
                      Ver resultados
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
