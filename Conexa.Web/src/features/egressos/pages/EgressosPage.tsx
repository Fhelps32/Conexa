import { useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { rotuloSituacao, Situacao } from '@/domain'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { SituacaoBadge } from '../components/SituacaoBadge'
import { useEgressos } from '../hooks/useEgressos'
import { useResumoEgressos } from '../hooks/useResumoEgressos'
import type { FiltroEgressos } from '../types'

const TAMANHO_PAGINA = 8

function iniciais(nome: string) {
  const partes = nome.split(' ')
  return (partes[0][0] + (partes.at(-1)?.[0] ?? '')).toUpperCase()
}

export function EgressosPage() {
  const [busca, setBusca] = useState('')
  const [situacao, setSituacao] = useState<Situacao | undefined>()
  const [pagina, setPagina] = useState(1)

  const filtro: FiltroEgressos = { busca, situacao }
  const { data, isPending, isError, refetch } = useEgressos(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoEgressos()

  const primeiro = data ? (data.pagina - 1) * data.tamanho + 1 : 0
  const ultimo = data ? primeiro + data.itens.length - 1 : 0

  function filtrarPorSituacao(nova?: Situacao) {
    setSituacao(nova)
    setPagina(1)
  }

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Fichário de egressos</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Lista de egressos</h1>
        <p className="mt-1 text-sm text-texto-suave">Ex-alunos da UGB importados do sistema acadêmico.</p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FichaIndice rotulo="Total" valor={resumo.data?.total ?? '—'} detalhe="egressos cadastrados" cor="var(--color-div-6)" ordem={0} />
        <FichaIndice rotulo="Formados" valor={resumo.data?.formados ?? '—'} detalhe="concluíram o curso" cor="var(--color-div-4)" ordem={1} />
        <FichaIndice rotulo="Evadidos" valor={resumo.data?.evadidos ?? '—'} detalhe="trancaram ou desistiram" cor="var(--color-div-1)" ordem={2} />
        <FichaIndice rotulo="Transferidos" valor={resumo.data?.transferidos ?? '—'} detalhe="para outra instituição" cor="var(--color-div-7)" ordem={3} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por situação">
          {[undefined, ...Object.values(Situacao)].map((valor) => {
            const ativo = situacao === valor
            return (
              <button
                key={valor ?? 'todas'}
                type="button"
                aria-pressed={ativo}
                onClick={() => filtrarPorSituacao(valor)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  ativo
                    ? 'border-aero-800 bg-aero-800 text-white'
                    : 'border-borda-forte bg-white text-texto-suave hover:border-aero-400 hover:text-aero-800'
                }`}
              >
                {valor === undefined ? 'Todas' : rotuloSituacao[valor]}
              </button>
            )
          })}
        </div>

        <label className="flex w-72 items-center gap-2 rounded-lg border border-borda-forte bg-white px-3 py-2 focus-within:border-aero-500">
          <Search size={16} className="text-texto-suave" aria-hidden="true" />
          <span className="sr-only">Buscar</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(1)
            }}
            placeholder="Nome ou matrícula"
            className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
          />
        </label>
      </div>

      {isError && (
        <p className="rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          Não foi possível carregar os egressos.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">
            Tentar de novo
          </button>
        </p>
      )}

      <div className="pilha entrar rounded-lg" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="papel overflow-hidden rounded-lg border border-borda shadow-cartao">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-borda bg-papel-2 text-left">
                {['Egresso', 'Curso', 'Período letivo', 'Situação'].map((coluna) => (
                  <th key={coluna} className="px-4 py-2.5 font-mono text-[0.68rem] font-medium tracking-[0.1em] text-texto-suave uppercase">
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isPending &&
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="border-b border-borda last:border-0">
                    <td colSpan={4} className="px-4 py-3.5">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-papel-3" />
                    </td>
                  </tr>
                ))}
  
              {data?.itens.map((egresso, indice) => (
                <tr
                  key={egresso.idPessoa}
                  style={{ '--ordem': indice } as CSSProperties}
                  className="entrar-linha border-b border-borda transition-colors last:border-0 hover:bg-pasta-100/60"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-aero-100 text-[0.7rem] font-semibold text-aero-700">
                        {iniciais(egresso.nome)}
                      </span>
                      <span className="leading-tight">
                        <span className="block font-medium text-texto">{egresso.nome}</span>
                        <span className="font-mono text-xs text-texto-suave">{egresso.matricula}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-texto">{egresso.curso}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.8rem] text-texto-suave">{egresso.periodoLetivo}</td>
                  <td className="px-4 py-2.5">
                    <SituacaoBadge situacao={egresso.situacao} />
                  </td>
                </tr>
              ))}
  
              {data && data.itens.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-texto-suave">
                    Nenhum egresso encontrado com esses filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
  
          {data && data.total > 0 && (
            <div className="flex items-center justify-between border-t border-borda bg-papel-2 px-4 py-2.5 text-xs text-texto-suave">
              <span>
                Mostrando <strong className="text-texto">{primeiro}–{ultimo}</strong> de{' '}
                <strong className="text-texto">{data.total}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => setPagina((p) => p - 1)}
                  aria-label="Página anterior"
                  className="grid size-8 cursor-pointer place-items-center rounded-md border border-borda-forte bg-white hover:bg-aero-50 disabled:cursor-default disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-mono">
                  {data.pagina} / {data.totalPaginas}
                </span>
                <button
                  type="button"
                  disabled={pagina >= data.totalPaginas}
                  onClick={() => setPagina((p) => p + 1)}
                  aria-label="Próxima página"
                  className="grid size-8 cursor-pointer place-items-center rounded-md border border-borda-forte bg-white hover:bg-aero-50 disabled:cursor-default disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
