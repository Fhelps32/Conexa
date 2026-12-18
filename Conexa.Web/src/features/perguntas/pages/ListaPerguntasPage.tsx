import { useState, type CSSProperties } from 'react'
import { Link, NavLink } from 'react-router'
import { Check, Plus, Search, X } from 'lucide-react'
import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { AcoesDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { Paginacao } from '@/shared/components/Paginacao'
import { TextoRico } from '@/shared/components/TextoRico'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { TipoPerguntaBadge } from '../components/TipoPerguntaBadge'
import { useExcluirPergunta, usePergunta } from '../hooks/useEdicaoPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import { usePerguntas } from '../hooks/usePerguntas'
import { useResumoPerguntas } from '../hooks/useResumoPerguntas'
import type { FaixaUsos, FiltroPerguntas, PerguntaItem } from '../types'

const TAMANHO_PAGINA = 8

const FILTRO_INICIAL: FiltroPerguntas = { busca: '', idsEtiquetas: [], usos: 'qualquer' }

const OPCOES_USOS: { valor: FaixaUsos; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer' },
  { valor: 'nenhum', rotulo: 'Nenhum formulário' },
  { valor: 'de1a2', rotulo: '1 a 2 formulários' },
  { valor: 'mais3', rotulo: '3 ou mais' },
]

const COLUNAS = ['Pergunta', 'Tipo', 'Obrigatória', 'Etiquetas', 'Formulários', 'Ações']

const classeSelect =
  'w-full cursor-pointer rounded-lg border border-borda-forte bg-white px-2.5 py-2 text-sm text-texto outline-none focus:border-aero-500 focus:ring-2 focus:ring-aero-100'

const classeRotulo = 'mb-1 block font-mono text-[0.65rem] tracking-[0.1em] text-texto-suave uppercase'

export function ListaPerguntasPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [paraExcluir, setParaExcluir] = useState<PerguntaItem | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirPergunta()
  const emUso = paraExcluir !== null && paraExcluir.usosEmFormularios > 0
  const detalhes = usePergunta(emUso ? paraExcluir.idPergunta : undefined)

  const { data, isPending, isError, refetch } = usePerguntas(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoPerguntas()
  const opcoes = useOpcoesPergunta()

  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)

  function filtrar<K extends keyof FiltroPerguntas>(campo: K, valor: FiltroPerguntas[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function alternarEtiqueta(id: number) {
    const atuais = filtro.idsEtiquetas
    filtrar('idsEtiquetas', atuais.includes(id) ? atuais.filter((e) => e !== id) : [...atuais, id])
  }

  function abrirExclusao(pergunta: PerguntaItem) {
    excluir.reset()
    setParaExcluir(pergunta)
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idPergunta } = paraExcluir
    excluir.mutate(idPergunta, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso('A pergunta foi excluída do banco.')
        if (data?.itens.length === 1 && pagina > 1) setPagina(pagina - 1)
      },
    })
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rotulo">Banco de perguntas</span>
          <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Lista de perguntas</h1>
          <p className="mt-1 text-sm text-texto-suave">Perguntas prontas para entrar nos formulários.</p>
        </div>
        <NavLink
          to="/perguntas/criar"
          className="inline-flex items-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-white shadow-cartao transition-colors hover:bg-aero-700"
        >
          <Plus size={16} aria-hidden="true" />
          Nova pergunta
        </NavLink>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FichaIndice rotulo="Total" valor={resumo.data?.total ?? '—'} detalhe="perguntas no banco" cor="var(--color-div-2)" ordem={0} />
        <FichaIndice rotulo="De escolha" valor={resumo.data?.deEscolha ?? '—'} detalhe="única ou múltipla" cor="var(--color-div-6)" ordem={1} />
        <FichaIndice rotulo="Texto livre" valor={resumo.data?.textoLivre ?? '—'} detalhe="resposta escrita" cor="var(--color-div-5)" ordem={2} />
        <FichaIndice rotulo="Sem uso" valor={resumo.data?.semUso ?? '—'} detalhe="fora de qualquer formulário" cor="var(--color-div-1)" ordem={3} />
      </div>

      <div className="papel entrar space-y-4 rounded-xl border border-borda p-4 shadow-cartao" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-64 flex-[2] items-center gap-2 rounded-lg border border-borda-forte bg-white px-3 py-2 focus-within:border-aero-500">
            <Search size={16} className="text-texto-suave" aria-hidden="true" />
            <span className="sr-only">Buscar pergunta</span>
            <input
              type="search"
              value={filtro.busca}
              onChange={(e) => filtrar('busca', e.target.value)}
              placeholder="Buscar pelo texto da pergunta"
              className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
            />
          </label>

          <div className="min-w-44 flex-1">
            <label htmlFor="filtro-tipo" className={classeRotulo}>
              Tipo de resposta
            </label>
            <select
              id="filtro-tipo"
              value={filtro.tipo ?? ''}
              onChange={(e) => filtrar('tipo', e.target.value ? (Number(e.target.value) as TipoPergunta) : undefined)}
              className={classeSelect}
            >
              <option value="">Todos</option>
              {Object.values(TipoPergunta).map((tipo) => (
                <option key={tipo} value={tipo}>
                  {rotuloTipoPergunta[tipo]}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-44 flex-1">
            <label htmlFor="filtro-usos" className={classeRotulo}>
              Usos em formulários
            </label>
            <select id="filtro-usos" value={filtro.usos} onChange={(e) => filtrar('usos', e.target.value as FaixaUsos)} className={classeSelect}>
              {OPCOES_USOS.map((opcao) => (
                <option key={opcao.valor} value={opcao.valor}>
                  {opcao.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-dashed border-borda-forte pt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p id="rotulo-etiquetas" className={classeRotulo}>
              Etiquetas <span className="normal-case tracking-normal">· mostra perguntas com qualquer uma das marcadas</span>
            </p>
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
          <div role="group" aria-labelledby="rotulo-etiquetas" className="flex flex-wrap gap-2">
            {opcoes.isPending &&
              Array.from({ length: 4 }, (_, i) => <span key={i} className="h-7 w-28 animate-pulse rounded-md bg-papel-3" />)}
            {opcoes.data?.etiquetas.map((etiqueta) => {
              const ativa = filtro.idsEtiquetas.includes(etiqueta.idEtiqueta)
              return (
                <button
                  key={etiqueta.idEtiqueta}
                  type="button"
                  aria-pressed={ativa}
                  onClick={() => alternarEtiqueta(etiqueta.idEtiqueta)}
                  className={`relative cursor-pointer rounded-md transition-all ${
                    ativa ? 'ring-2 ring-aero-800 ring-offset-2 ring-offset-papel' : 'opacity-55 grayscale-[35%] hover:opacity-100 hover:grayscale-0'
                  }`}
                >
                  <EtiquetaVisual titulo={etiqueta.titulo} cor={etiqueta.cor} />
                  {ativa && (
                    <span className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-aero-800 text-white">
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {isError && (
        <p className="rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          Não foi possível carregar as perguntas.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">
            Tentar de novo
          </button>
        </p>
      )}

      <AvisoSucesso mensagem={aviso} onFechar={() => setAviso('')} />

      <div className="pilha entrar rounded-lg" style={{ '--ordem': 5 } as CSSProperties}>
        <div className="papel overflow-x-auto rounded-lg border border-borda shadow-cartao">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-borda bg-papel-2 text-left">
                {COLUNAS.map((coluna, i) => (
                  <th
                    key={coluna}
                    className={`px-4 py-2.5 font-mono text-[0.68rem] font-medium tracking-[0.1em] text-texto-suave uppercase ${
                      i === 2 || i === 4 ? 'text-center' : ''
                    } ${coluna === 'Ações' ? 'sr-only' : ''}`}
                  >
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isPending &&
                Array.from({ length: 4 }, (_, i) => (
                  <tr key={i} className="border-b border-borda last:border-0">
                    <td colSpan={COLUNAS.length} className="px-4 py-4">
                      <div className="h-5 w-2/3 animate-pulse rounded bg-papel-3" />
                    </td>
                  </tr>
                ))}

              {data?.itens.map((pergunta, indice) => {
                const nova = pergunta.idPergunta === destaque?.idDestaque
                return (
                  <tr
                    key={pergunta.idPergunta}
                    style={{ '--ordem': indice } as CSSProperties}
                    className={`entrar-linha border-b border-borda align-top transition-colors last:border-0 hover:bg-pasta-100/60 ${
                      nova ? 'bg-ok-fundo/70 shadow-[inset_4px_0_0_var(--color-ok)]' : ''
                    }`}
                  >
                    <td className="max-w-md px-4 py-3">
                      <p className="leading-snug text-texto">
                        <TextoRico texto={pergunta.texto} />
                        {nova && (
                          <span className="ml-2 inline-block rounded bg-ok px-1.5 py-0.5 align-middle font-mono text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                            {destaque?.rotulo}
                          </span>
                        )}
                      </p>
                      {pergunta.ajuda && <p className="mt-1 text-xs text-texto-suave">{pergunta.ajuda}</p>}
                      {pergunta.opcoes.length > 0 && (
                        <p className="mt-1 line-clamp-1 text-xs text-texto-suave">{pergunta.opcoes.join(' · ')}</p>
                      )}
                      {pergunta.escala && (
                        <p className="mt-1 font-mono text-xs text-texto-suave">
                          {pergunta.escala.minimo} a {pergunta.escala.maximo}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <TipoPerguntaBadge tipo={pergunta.tipo} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      {pergunta.obrigatoria ? (
                        <span className="text-xs font-medium text-aero-800">Sim</span>
                      ) : (
                        <span className="text-texto-suave/60" aria-label="não">
                          —
                        </span>
                      )}
                    </td>
                    <td className="max-w-64 px-4 py-3">
                      {pergunta.etiquetas.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {pergunta.etiquetas.map((e) => (
                            <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-texto-suave">Sem etiqueta</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums">
                      {pergunta.usosEmFormularios ? (
                        <span className="font-medium text-texto">{pergunta.usosEmFormularios}</span>
                      ) : (
                        <span className="text-texto-suave/60" aria-label="nenhum">
                          —
                        </span>
                      )}
                    </td>
                    <td className="w-px px-2 py-2.5">
                      <AcoesDaLinha
                        nome={textoSemFormatacao(pergunta.texto)}
                        editarEm={`/perguntas/${pergunta.idPergunta}/editar`}
                        onExcluir={() => abrirExclusao(pergunta)}
                      />
                    </td>
                  </tr>
                )
              })}

              {data && data.itens.length === 0 && (
                <tr>
                  <td colSpan={COLUNAS.length} className="px-4 py-12 text-center">
                    {temFiltro ? (
                      <>
                        <p className="text-texto-suave">Nenhuma pergunta com esses filtros.</p>
                        <button
                          type="button"
                          onClick={limparFiltros}
                          className="mt-2 cursor-pointer text-sm font-semibold text-aero-600 underline underline-offset-2"
                        >
                          Limpar filtros
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-texto-suave">Nenhuma pergunta no banco ainda.</p>
                        <NavLink to="/perguntas/criar" className="mt-2 inline-block text-sm font-semibold text-aero-600 underline underline-offset-2">
                          Criar a primeira pergunta
                        </NavLink>
                      </>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {data && data.total > 0 && <Paginacao resultado={data} onMudar={setPagina} />}
        </div>
      </div>

      <ConfirmarExclusao
        aberto={paraExcluir !== null}
        titulo="Excluir pergunta"
        nome={paraExcluir ? textoSemFormatacao(paraExcluir.texto) : ''}
        pendente={excluir.isPending}
        erro={excluir.isError ? excluir.error.message : undefined}
        bloqueio={
          emUso ? (
            <>
              <p className="font-semibold">Essa pergunta não pode ser excluída.</p>
              <p className="mt-1">Ela está nestes formulários. Tire a pergunta de todos eles antes de excluir:</p>
              <ul className="mt-2 space-y-1">
                {detalhes.isPending && <li className="h-4 w-2/3 animate-pulse rounded bg-pasta-200" />}
                {detalhes.data?.formularios.map((f) => (
                  <li key={f.idFormulario} className="flex items-center gap-2">
                    <span aria-hidden="true">•</span>
                    <span className="font-medium">{f.titulo}</span>
                    {f.disparado && <span className="text-xs">(já disparado)</span>}
                  </li>
                ))}
              </ul>
              <Link to="/formularios/lista" className="mt-3 inline-block font-semibold underline underline-offset-2">
                Ir para a lista de formulários
              </Link>
            </>
          ) : undefined
        }
        consequencia={<p>Ela sai do banco de perguntas e das etiquetas em que estiver.</p>}
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
