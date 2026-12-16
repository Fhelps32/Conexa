import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { rotuloSituacao } from '@/domain'
import { useEgressos } from '../hooks/useEgressos'
import type { FiltroEgressos } from '../types'

const TAMANHO_PAGINA = 10

export function EgressosPage() {
  const [busca, setBusca] = useState('')
  const [pagina, setPagina] = useState(1)

  const filtro: FiltroEgressos = { busca }
  const { data, isPending, isError, refetch } = useEgressos(filtro, { pagina, tamanho: TAMANHO_PAGINA })

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-aero-800">Lista de egressos</h1>
          {data && <p className="text-sm text-texto-suave">{data.total} egressos encontrados</p>}
        </div>

        <label className="flex w-80 items-center gap-2 rounded-lg border border-borda bg-folha px-3 py-1.5 shadow-suave focus-within:border-aero-400">
          <Search size={18} className="text-texto-suave" />
          <input
            type="search"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(1)
            }}
            placeholder="Buscar por nome ou matrícula"
            className="w-full bg-transparent outline-none"
          />
        </label>
      </header>

      {isPending && <p className="text-texto-suave">Carregando…</p>}

      {isError && (
        <p className="font-bold text-red-700">
          Não foi possível carregar os egressos.{' '}
          <button type="button" onClick={() => refetch()} className="underline">
            Tentar de novo
          </button>
        </p>
      )}

      {data && (
        <>
          <div className="overflow-hidden rounded-lg border border-borda">
            <table className="w-full text-sm">
              <thead className="bg-aero-50 text-left text-aero-800">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Matrícula</th>
                  <th className="px-4 py-3">Curso</th>
                  <th className="px-4 py-3">Período letivo</th>
                  <th className="px-4 py-3">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.itens.map((egresso) => (
                  <tr key={egresso.idPessoa} className="border-t border-borda hover:bg-pasta-50">
                    <td className="px-4 py-2.5 font-medium">{egresso.nome}</td>
                    <td className="px-4 py-2.5">{egresso.matricula}</td>
                    <td className="px-4 py-2.5">{egresso.curso}</td>
                    <td className="px-4 py-2.5">{egresso.periodoLetivo}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-full bg-aero-100 px-2.5 py-0.5 text-xs font-medium text-aero-700">
                        {rotuloSituacao[egresso.situacao]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-end gap-3 text-sm font-medium">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((p) => p - 1)}
              aria-label="Página anterior"
              className="grid size-9 place-items-center rounded-lg border border-borda bg-folha shadow-suave hover:bg-aero-50 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            <span>
              Página {data.pagina} de {data.totalPaginas}
            </span>
            <button
              type="button"
              disabled={pagina >= data.totalPaginas}
              onClick={() => setPagina((p) => p + 1)}
              aria-label="Próxima página"
              className="grid size-9 place-items-center rounded-lg border border-borda bg-folha shadow-suave hover:bg-aero-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </>
      )}
    </section>
  )
}