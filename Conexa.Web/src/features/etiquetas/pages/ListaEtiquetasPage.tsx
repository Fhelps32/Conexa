import { useState, type CSSProperties, type ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Plus, Search, X } from 'lucide-react'
import { rotuloSituacao, rotuloTipoEtiqueta, TipoEtiqueta } from '@/domain'
import { AcoesDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { Paginacao } from '@/shared/components/Paginacao'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { plural } from '@/shared/utils/texto'
import { EtiquetaVisual } from '../components/EtiquetaVisual'
import { TipoEtiquetaBadge } from '../components/TipoEtiquetaBadge'
import { useExcluirEtiqueta } from '../hooks/useEdicaoEtiqueta'
import { useEtiquetas } from '../hooks/useEtiquetas'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import { useResumoEtiquetas } from '../hooks/useResumoEtiquetas'
import type { EtiquetaResumo, FaixaEgressos, FiltroEtiquetas, FiltroUso } from '../types'

const TAMANHO_PAGINA = 8

const FILTRO_INICIAL: FiltroEtiquetas = {
  busca: '',
  perguntas: 'qualquer',
  formularios: 'qualquer',
  disparos: 'qualquer',
  egressos: 'qualquer',
}

const OPCOES_USO: { valor: FiltroUso; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer' },
  { valor: 'com', rotulo: 'Com uso' },
  { valor: 'sem', rotulo: 'Sem uso' },
]

const OPCOES_EGRESSOS: { valor: FaixaEgressos; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer' },
  { valor: 'nenhum', rotulo: 'Nenhum' },
  { valor: 'ate5', rotulo: '1 a 5' },
  { valor: 'de6a10', rotulo: '6 a 10' },
  { valor: 'mais10', rotulo: 'Mais de 10' },
]

const COLUNAS = ['Etiqueta', 'Tipo', 'Público', 'Perguntas', 'Formulários', 'Disparos', 'Egressos', 'Ações']

const classeSelect =
  'w-full cursor-pointer rounded-lg border border-borda-forte bg-white px-2.5 py-2 text-sm text-texto outline-none focus:border-aero-500 focus:ring-2 focus:ring-aero-100'

function CampoDeFiltro({ id, rotulo, children }: { id: string; rotulo: string; children: (id: string) => ReactNode }) {
  return (
    <div className="min-w-36 flex-1">
      <label htmlFor={id} className="mb-1 block font-mono text-[0.65rem] tracking-[0.1em] text-texto-suave uppercase">
        {rotulo}
      </label>
      {children(id)}
    </div>
  )
}

function Contagem({ valor }: { valor: number }) {
  return valor === 0 ? (
    <span className="text-texto-suave/60" aria-label="nenhum">
      —
    </span>
  ) : (
    <span className="font-medium text-texto">{valor}</span>
  )
}

function consequenciaDaExclusao(etiqueta: EtiquetaResumo | null) {
  if (!etiqueta) return ''
  const usos = [
    etiqueta.usosEmPerguntas > 0 && plural(etiqueta.usosEmPerguntas, 'pergunta', 'perguntas'),
    etiqueta.usosEmFormularios > 0 && plural(etiqueta.usosEmFormularios, 'formulário', 'formulários'),
  ].filter(Boolean)
  if (usos.length === 0) return 'Ela não está em nenhuma pergunta nem formulário.'
  return `Ela sai de ${usos.join(' e ')}, que continuam existindo.`
}

export function ListaEtiquetasPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [paraExcluir, setParaExcluir] = useState<EtiquetaResumo | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirEtiqueta()

  const { data, isPending, isError, refetch } = useEtiquetas(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoEtiquetas()
  const opcoes = useOpcoesEtiqueta()

  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)

  function abrirExclusao(etiqueta: EtiquetaResumo) {
    excluir.reset()
    setParaExcluir(etiqueta)
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idEtiqueta, titulo } = paraExcluir
    excluir.mutate(idEtiqueta, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso(`A etiqueta “${titulo}” foi excluída.`)
        if (data?.itens.length === 1 && pagina > 1) setPagina(pagina - 1)
      },
    })
  }

  function filtrar<K extends keyof FiltroEtiquetas>(campo: K, valor: FiltroEtiquetas[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rotulo">Arquivo de etiquetas</span>
          <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Lista de etiquetas</h1>
          <p className="mt-1 text-sm text-texto-suave">Públicos salvos para montar formulários e disparos.</p>
        </div>
        <NavLink
          to="/etiquetas/criar"
          className="inline-flex items-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-white shadow-cartao transition-colors hover:bg-aero-700"
        >
          <Plus size={16} aria-hidden="true" />
          Nova etiqueta
        </NavLink>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FichaIndice rotulo="Total" valor={resumo.data?.total ?? '—'} detalhe="etiquetas criadas" cor="var(--color-div-6)" ordem={0} />
        <FichaIndice rotulo="Genéricas" valor={resumo.data?.genericas ?? '—'} detalhe="servem para vários usos" cor="var(--color-div-5)" ordem={1} />
        <FichaIndice rotulo="Específicas" valor={resumo.data?.especificas ?? '—'} detalhe="para um público pontual" cor="var(--color-div-7)" ordem={2} />
        <FichaIndice rotulo="Sem uso" valor={resumo.data?.semUso ?? '—'} detalhe="sem pergunta, formulário ou disparo" cor="var(--color-div-2)" ordem={3} />
      </div>

      <div className="papel entrar space-y-4 rounded-xl border border-borda p-4 shadow-cartao" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-64 flex-[2] items-center gap-2 rounded-lg border border-borda-forte bg-white px-3 py-2 focus-within:border-aero-500">
            <Search size={16} className="text-texto-suave" aria-hidden="true" />
            <span className="sr-only">Buscar etiqueta</span>
            <input
              type="search"
              value={filtro.busca}
              onChange={(e) => filtrar('busca', e.target.value)}
              placeholder="Buscar por título ou descrição"
              className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
            />
          </label>

          <div className="flex gap-1.5" role="group" aria-label="Filtrar por tipo">
            {[undefined, TipoEtiqueta.Generica, TipoEtiqueta.Especifica].map((tipo) => {
              const ativo = filtro.tipo === tipo
              return (
                <button
                  key={tipo ?? 'todos'}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => filtrar('tipo', tipo)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    ativo
                      ? 'border-aero-800 bg-aero-800 text-white'
                      : 'border-borda-forte bg-white text-texto-suave hover:border-aero-400 hover:text-aero-800'
                  }`}
                >
                  {tipo === undefined ? 'Todos os tipos' : rotuloTipoEtiqueta[tipo]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 border-t border-dashed border-borda-forte pt-4">
          <CampoDeFiltro id="filtro-curso" rotulo="Curso">
            {(id) => (
              <select
                id={id}
                value={filtro.idCurso ?? ''}
                onChange={(e) => filtrar('idCurso', e.target.value ? Number(e.target.value) : undefined)}
                className={classeSelect}
              >
                <option value="">Todos</option>
                {(opcoes.data?.cursos ?? []).map((curso) => (
                  <option key={curso.idCurso} value={curso.idCurso}>
                    {curso.nome}
                  </option>
                ))}
              </select>
            )}
          </CampoDeFiltro>

          {(
            [
              ['perguntas', 'Uso em perguntas'],
              ['formularios', 'Uso em formulários'],
              ['disparos', 'Uso em disparos'],
            ] as const
          ).map(([campo, rotulo]) => (
            <CampoDeFiltro key={campo} id={`filtro-${campo}`} rotulo={rotulo}>
              {(id) => (
                <select id={id} value={filtro[campo]} onChange={(e) => filtrar(campo, e.target.value as FiltroUso)} className={classeSelect}>
                  {OPCOES_USO.map((opcao) => (
                    <option key={opcao.valor} value={opcao.valor}>
                      {opcao.rotulo}
                    </option>
                  ))}
                </select>
              )}
            </CampoDeFiltro>
          ))}

          <CampoDeFiltro id="filtro-egressos" rotulo="Qtd. de egressos">
            {(id) => (
              <select id={id} value={filtro.egressos} onChange={(e) => filtrar('egressos', e.target.value as FaixaEgressos)} className={classeSelect}>
                {OPCOES_EGRESSOS.map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            )}
          </CampoDeFiltro>

          <button
            type="button"
            onClick={limparFiltros}
            disabled={!temFiltro}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-aero-600 transition-colors hover:bg-aero-50 hover:text-aero-800 disabled:cursor-default disabled:opacity-0"
          >
            <X size={15} aria-hidden="true" />
            Limpar filtros
          </button>
        </div>
      </div>

      {isError && (
        <p className="rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          Não foi possível carregar as etiquetas.{' '}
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
                    className={`py-2.5 font-mono text-[0.68rem] font-medium tracking-[0.1em] text-texto-suave uppercase ${i > 2 ? 'px-2 text-center' : 'px-4'} ${coluna === 'Ações' ? 'sr-only' : ''}`}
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
                      <div className="h-5 w-1/2 animate-pulse rounded bg-papel-3" />
                    </td>
                  </tr>
                ))}

              {data?.itens.map((etiqueta, indice) => {
                const nova = etiqueta.idEtiqueta === destaque?.idDestaque
                return (
                  <tr
                    key={etiqueta.idEtiqueta}
                    style={{ '--ordem': indice } as CSSProperties}
                    className={`entrar-linha border-b border-borda align-top transition-colors last:border-0 hover:bg-pasta-100/60 ${
                      nova ? 'bg-ok-fundo/70 shadow-[inset_4px_0_0_var(--color-ok)]' : ''
                    }`}
                  >
                    <td className="max-w-72 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <EtiquetaVisual titulo={etiqueta.titulo} cor={etiqueta.cor} />
                        {nova && (
                          <span className="rounded bg-ok px-1.5 py-0.5 font-mono text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                            {destaque?.rotulo}
                          </span>
                        )}
                      </div>
                      {etiqueta.descricao && <p className="mt-1.5 line-clamp-2 text-xs text-texto-suave">{etiqueta.descricao}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <TipoEtiquetaBadge tipo={etiqueta.tipo} />
                    </td>
                    <td className="max-w-64 px-4 py-3 text-xs leading-relaxed">
                      <p className="text-texto">{etiqueta.nomesCursos.length ? etiqueta.nomesCursos.join(', ') : 'Todos os cursos'}</p>
                      <p className="text-texto-suave">{etiqueta.situacoes.map((s) => rotuloSituacao[s]).join(', ')}</p>
                      {etiqueta.periodosLetivos.length > 0 && (
                        <p className="font-mono text-texto-suave">{etiqueta.periodosLetivos.join(', ')}</p>
                      )}
                    </td>
                    <td className="px-2 py-3 text-center tabular-nums">
                      <Contagem valor={etiqueta.usosEmPerguntas} />
                    </td>
                    <td className="px-2 py-3 text-center tabular-nums">
                      <Contagem valor={etiqueta.usosEmFormularios} />
                    </td>
                    <td className="px-2 py-3 text-center tabular-nums">
                      <Contagem valor={etiqueta.usosEmDisparos} />
                    </td>
                    <td className="px-2 py-3 text-center tabular-nums">
                      <Contagem valor={etiqueta.quantidadeEgressos} />
                    </td>
                    <td className="w-px px-2 py-2.5">
                      <AcoesDaLinha
                        nome={etiqueta.titulo}
                        editarEm={`/etiquetas/${etiqueta.idEtiqueta}/editar`}
                        onExcluir={() => abrirExclusao(etiqueta)}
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
                        <p className="text-texto-suave">Nenhuma etiqueta com esses filtros.</p>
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
                        <p className="text-texto-suave">Nenhuma etiqueta criada ainda.</p>
                        <NavLink to="/etiquetas/criar" className="mt-2 inline-block text-sm font-semibold text-aero-600 underline underline-offset-2">
                          Criar a primeira etiqueta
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
        titulo="Excluir etiqueta"
        nome={paraExcluir?.titulo ?? ''}
        pendente={excluir.isPending}
        erro={excluir.isError ? excluir.error.message : undefined}
        bloqueio={
          paraExcluir && paraExcluir.usosEmDisparos > 0 ? (
            <>
              <p className="font-semibold">Essa etiqueta não pode ser excluída.</p>
              <p className="mt-1">
                Ela foi usada em {plural(paraExcluir.usosEmDisparos, 'disparo', 'disparos')} e precisa continuar no histórico para explicar quem recebeu cada formulário.
              </p>
            </>
          ) : undefined
        }
        consequencia={<p>{consequenciaDaExclusao(paraExcluir)}</p>}
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
