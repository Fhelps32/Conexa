import { useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { Search, X } from 'lucide-react'
import { rotuloSituacao, Situacao } from '@/domain'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { Paginacao } from '@/shared/components/Paginacao'
import { SeletorDeChips } from '@/shared/components/SeletorDeChips'
import { ContatoBadge } from '../components/ContatoBadge'
import { FichaEgressoPainel } from '../components/FichaEgressoPainel'
import { SituacaoBadge } from '../components/SituacaoBadge'
import { rotuloContato } from '../contato'
import { useEgressos } from '../hooks/useEgressos'
import { useOpcoesEgressos } from '../hooks/useOpcoesEgressos'
import { useResumoEgressos } from '../hooks/useResumoEgressos'
import type { FiltroEgressos, StatusContato } from '../types'

const TAMANHO_PAGINA = 10

const FILTRO_INICIAL: FiltroEgressos = { busca: '', situacoes: [] }

const FICHAS: { situacao: Situacao; detalhe: string; cor: string }[] = [
  { situacao: Situacao.Formado, detalhe: 'concluíram o curso', cor: 'var(--color-div-4)' },
  { situacao: Situacao.Transferido, detalhe: 'foram para outra instituição', cor: 'var(--color-div-7)' },
  { situacao: Situacao.Trancado, detalhe: 'trancaram a matrícula', cor: 'var(--color-div-3)' },
  { situacao: Situacao.NaoRenovado, detalhe: 'não renovaram a matrícula', cor: 'var(--color-div-2)' },
  { situacao: Situacao.Desistente, detalhe: 'desistiram do curso', cor: 'var(--color-div-1)' },
]

const ROTULO_FICHA: Record<Situacao, string> = {
  [Situacao.Formado]: 'Formados',
  [Situacao.Transferido]: 'Transferidos',
  [Situacao.Trancado]: 'Trancados',
  [Situacao.NaoRenovado]: 'Não renovados',
  [Situacao.Desistente]: 'Desistentes',
}

const OPCOES_SITUACAO = Object.values(Situacao).map((valor) => ({ valor, rotulo: rotuloSituacao[valor] }))

const COLUNAS = ['Egresso', 'Curso', 'Período letivo', 'Situação', 'Contato']

const classeSelect =
  'w-full cursor-pointer rounded-lg border border-borda-forte bg-white px-2.5 py-2 text-sm text-texto outline-none focus:border-aero-500 focus:ring-2 focus:ring-aero-100'

const classeRotulo = 'mb-1 block font-mono text-[0.65rem] tracking-[0.1em] text-texto-suave uppercase'

function iniciais(nome: string) {
  const partes = nome.split(' ')
  return (partes[0][0] + (partes.at(-1)?.[0] ?? '')).toUpperCase()
}

export function ListaEgressosPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [parametros, setParametros] = useSearchParams()

  const idAberto = Number(parametros.get('egresso')) || undefined

  const { data, isPending, isError, refetch } = useEgressos(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoEgressos()
  const opcoes = useOpcoesEgressos()

  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)
  const periodos = opcoes.data?.periodosLetivos ?? []

  function filtrar<K extends keyof FiltroEgressos>(campo: K, valor: FiltroEgressos[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function alternarFicha(situacao: Situacao) {
    const sozinha = filtro.situacoes.length === 1 && filtro.situacoes[0] === situacao
    filtrar('situacoes', sozinha ? [] : [situacao])
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  function abrirFicha(idPessoa: number) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais)
      novos.set('egresso', String(idPessoa))
      return novos
    })
  }

  function fecharFicha() {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais)
      novos.delete('egresso')
      return novos
    })
  }

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Fichário de egressos</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Lista de egressos</h1>
        <p className="mt-1 text-sm text-texto-suave">Ex-alunos da UGB vindos do sistema acadêmico. Clique num nome para abrir a ficha.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <FichaIndice
          rotulo="Total"
          valor={resumo.data?.total ?? '—'}
          detalhe="egressos cadastrados"
          cor="var(--color-div-6)"
          ordem={0}
          ativo={filtro.situacoes.length === 0}
          onClick={() => filtrar('situacoes', [])}
        />
        {FICHAS.map(({ situacao, detalhe, cor }, i) => (
          <FichaIndice
            key={situacao}
            rotulo={ROTULO_FICHA[situacao]}
            valor={resumo.data?.porSituacao[situacao] ?? '—'}
            detalhe={detalhe}
            cor={cor}
            ordem={i + 1}
            ativo={filtro.situacoes.length === 1 && filtro.situacoes[0] === situacao}
            onClick={() => alternarFicha(situacao)}
          />
        ))}
      </div>

      <div className="papel entrar space-y-4 rounded-xl border border-borda p-4 shadow-cartao" style={{ '--ordem': 6 } as CSSProperties}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(14rem,2fr)_1fr_1fr_1fr]">
          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 rounded-lg border border-borda-forte bg-white px-3 py-2 focus-within:border-aero-500">
              <Search size={16} className="text-texto-suave" aria-hidden="true" />
              <span className="sr-only">Buscar por nome ou matrícula</span>
              <input
                type="search"
                value={filtro.busca}
                onChange={(e) => filtrar('busca', e.target.value)}
                placeholder="Nome ou matrícula"
                className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
              />
            </label>
          </div>

          <div>
            <label htmlFor="filtro-curso" className={classeRotulo}>
              Curso
            </label>
            <select
              id="filtro-curso"
              value={filtro.idCurso ?? ''}
              onChange={(e) => filtrar('idCurso', e.target.value ? Number(e.target.value) : undefined)}
              className={classeSelect}
            >
              <option value="">Todos</option>
              {opcoes.data?.cursos.map((c) => (
                <option key={c.idCurso} value={c.idCurso}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-etiqueta" className={classeRotulo}>
              Etiqueta
            </label>
            <select
              id="filtro-etiqueta"
              value={filtro.idEtiqueta ?? ''}
              onChange={(e) => filtrar('idEtiqueta', e.target.value ? Number(e.target.value) : undefined)}
              className={classeSelect}
            >
              <option value="">Todas</option>
              {opcoes.data?.etiquetas.map((e) => (
                <option key={e.idEtiqueta} value={e.idEtiqueta}>
                  {e.titulo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-contato" className={classeRotulo}>
              Contato
            </label>
            <select
              id="filtro-contato"
              value={filtro.contato ?? ''}
              onChange={(e) => filtrar('contato', (e.target.value || undefined) as StatusContato | undefined)}
              className={classeSelect}
            >
              <option value="">Qualquer</option>
              {(Object.keys(rotuloContato) as StatusContato[]).map((c) => (
                <option key={c} value={c}>
                  {rotuloContato[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-borda-forte pt-4">
          <div className="flex flex-wrap items-end gap-6">
            <fieldset>
              <legend className={classeRotulo}>Período letivo</legend>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor="filtro-periodo-de">
                  De
                </label>
                <select
                  id="filtro-periodo-de"
                  value={filtro.periodoDe ?? ''}
                  onChange={(e) => filtrar('periodoDe', e.target.value || undefined)}
                  className={classeSelect.replace('w-full', 'w-40')}
                >
                  <option value="">Desde o início</option>
                  {periodos.map((p) => (
                    <option key={p} value={p} disabled={Boolean(filtro.periodoAte) && p > filtro.periodoAte!}>
                      {p}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-texto-suave">até</span>
                <label className="sr-only" htmlFor="filtro-periodo-ate">
                  Até
                </label>
                <select
                  id="filtro-periodo-ate"
                  value={filtro.periodoAte ?? ''}
                  onChange={(e) => filtrar('periodoAte', e.target.value || undefined)}
                  className={classeSelect.replace('w-full', 'w-40')}
                >
                  <option value="">Hoje</option>
                  {periodos.map((p) => (
                    <option key={p} value={p} disabled={Boolean(filtro.periodoDe) && p < filtro.periodoDe!}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </fieldset>

            <div>
              <p id="rotulo-situacao" className={classeRotulo}>
                Situação
              </p>
              <div role="group" aria-labelledby="rotulo-situacao">
                <SeletorDeChips opcoes={OPCOES_SITUACAO} selecionados={filtro.situacoes} onChange={(s) => filtrar('situacoes', s)} />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={limparFiltros}
            disabled={!temFiltro}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-aero-600 transition-colors hover:bg-aero-50 hover:text-aero-800 disabled:cursor-default disabled:opacity-0"
          >
            <X size={15} aria-hidden="true" />
            Limpar filtros
          </button>
        </div>
      </div>

      {isError && (
        <p className="rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          Não foi possível carregar os egressos.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">
            Tentar de novo
          </button>
        </p>
      )}

      <div className="pilha entrar rounded-lg" style={{ '--ordem': 7 } as CSSProperties}>
        <div className="papel overflow-x-auto rounded-lg border border-borda shadow-cartao">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-borda bg-papel-2 text-left">
                {COLUNAS.map((coluna) => (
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
                    <td colSpan={COLUNAS.length} className="px-4 py-3.5">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-papel-3" />
                    </td>
                  </tr>
                ))}

              {data?.itens.map((egresso, indice) => (
                <tr
                  key={egresso.idPessoa}
                  style={{ '--ordem': indice } as CSSProperties}
                  className={`entrar-linha border-b border-borda transition-colors last:border-0 hover:bg-pasta-100/60 ${
                    egresso.idPessoa === idAberto ? 'bg-aero-50' : ''
                  }`}
                >
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => abrirFicha(egresso.idPessoa)} className="group flex cursor-pointer items-center gap-3 text-left">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-aero-100 text-[0.7rem] font-semibold text-aero-700">
                        {iniciais(egresso.nome)}
                      </span>
                      <span className="leading-tight">
                        <span className="block font-medium text-texto underline-offset-2 group-hover:text-aero-700 group-hover:underline">
                          {egresso.nome}
                        </span>
                        <span className="font-mono text-xs text-texto-suave">{egresso.matricula}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-texto">{egresso.curso}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.8rem] text-texto-suave">{egresso.periodoLetivo}</td>
                  <td className="px-4 py-2.5">
                    <SituacaoBadge situacao={egresso.situacao} />
                  </td>
                  <td className="px-4 py-2.5">
                    <ContatoBadge contato={egresso.contato} />
                  </td>
                </tr>
              ))}

              {data && data.itens.length === 0 && (
                <tr>
                  <td colSpan={COLUNAS.length} className="px-4 py-12 text-center">
                    <p className="text-texto-suave">Nenhum egresso com esses filtros.</p>
                    {temFiltro && (
                      <button
                        type="button"
                        onClick={limparFiltros}
                        className="mt-2 cursor-pointer text-sm font-semibold text-aero-600 underline underline-offset-2"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {data && data.total > 0 && <Paginacao resultado={data} onMudar={setPagina} />}
        </div>
      </div>

      <FichaEgressoPainel idPessoa={idAberto} onFechar={fecharFicha} />
    </section>
  )
}
