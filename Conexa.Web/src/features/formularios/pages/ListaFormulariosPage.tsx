import { useState, type CSSProperties } from 'react'
import { Link, NavLink } from 'react-router'
import { Archive, ArchiveRestore, ChartColumn, Clock, ListChecks, Plus, Search, X } from 'lucide-react'
import { rotuloStatusFormulario, StatusFormulario } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { AcoesDaLinha, classeBotaoDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { Paginacao } from '@/shared/components/Paginacao'
import { SeletorDeChips } from '@/shared/components/SeletorDeChips'
import { TextoRico } from '@/shared/components/TextoRico'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { plural } from '@/shared/utils/texto'
import { StatusFormularioBadge } from '../components/StatusFormularioBadge'
import { useExcluirFormulario, useMudarStatusFormulario } from '../hooks/useEdicaoFormulario'
import { useFormularios } from '../hooks/useFormularios'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { useResumoFormularios } from '../hooks/useResumoFormularios'
import type { FiltroFormularios, FormularioItem, UsoEmDisparos } from '../types'

const TAMANHO_PAGINA = 8

const FILTRO_INICIAL: FiltroFormularios = { busca: '', status: [], disparos: 'qualquer' }

const OPCOES_STATUS = Object.values(StatusFormulario).map((valor) => ({ valor, rotulo: rotuloStatusFormulario[valor] }))

const OPCOES_DISPAROS: { valor: UsoEmDisparos; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer' },
  { valor: 'nunca', rotulo: 'Nunca disparado' },
  { valor: 'usado', rotulo: 'Já disparado' },
]

const COLUNAS = ['Formulário', 'Status', 'Etiquetas', 'Disparos', 'Criado em', 'Ações']

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

const classeSelect =
  'w-full cursor-pointer rounded-lg border border-borda-forte bg-white px-2.5 py-2 text-sm text-texto outline-none focus:border-aero-500 focus:ring-2 focus:ring-aero-100'

const classeRotulo = 'mb-1 block font-mono text-[0.65rem] tracking-[0.1em] text-texto-suave uppercase'

function formatarData(iso: string) {
  return formatoData.format(new Date(iso)).replaceAll(' de ', ' ').replace('.', '')
}

export function ListaFormulariosPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [paraExcluir, setParaExcluir] = useState<FormularioItem | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirFormulario()
  const mudarStatus = useMudarStatusFormulario()

  const { data, isPending, isError, refetch } = useFormularios(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoFormularios()
  const opcoes = useOpcoesFormulario()

  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)

  function filtrar<K extends keyof FiltroFormularios>(campo: K, valor: FiltroFormularios[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function abrirExclusao(formulario: FormularioItem) {
    excluir.reset()
    mudarStatus.reset()
    setParaExcluir(formulario)
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idFormulario, titulo } = paraExcluir
    excluir.mutate(idFormulario, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso(`O formulário “${titulo}” foi excluído.`)
        if (data?.itens.length === 1 && pagina > 1) setPagina(pagina - 1)
      },
    })
  }

  function alternarArquivo(formulario: FormularioItem, aoTerminar?: () => void) {
    const arquivar = formulario.status !== StatusFormulario.Arquivado
    mudarStatus.mutate(
      { id: formulario.idFormulario, status: arquivar ? StatusFormulario.Arquivado : StatusFormulario.Publicado },
      {
        onSuccess: () => {
          aoTerminar?.()
          setAviso(
            arquivar
              ? `“${formulario.titulo}” foi arquivado. Ele sai das opções de disparo, mas o histórico continua.`
              : `“${formulario.titulo}” voltou para os publicados.`,
          )
        },
        onError: () => setAviso(''),
      },
    )
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rotulo">Formulários</span>
          <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Lista de formulários</h1>
          <p className="mt-1 text-sm text-texto-suave">Os formulários publicados podem ir num disparo para os egressos.</p>
        </div>
        <NavLink
          to="/formularios/criar"
          className="inline-flex items-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-white shadow-cartao transition-colors hover:bg-aero-700"
        >
          <Plus size={16} aria-hidden="true" />
          Novo formulário
        </NavLink>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FichaIndice rotulo="Total" valor={resumo.data?.total ?? '—'} detalhe="formulários" cor="var(--color-div-3)" ordem={0} />
        <FichaIndice rotulo="Publicados" valor={resumo.data?.publicados ?? '—'} detalhe="prontos para disparo" cor="var(--color-div-5)" ordem={1} />
        <FichaIndice rotulo="Rascunhos" valor={resumo.data?.rascunhos ?? '—'} detalhe="ainda em montagem" cor="var(--color-div-4)" ordem={2} />
        <FichaIndice rotulo="Nunca disparados" valor={resumo.data?.nuncaDisparados ?? '—'} detalhe="sem envio aos egressos" cor="var(--color-div-1)" ordem={3} />
      </div>

      <div className="papel entrar space-y-4 rounded-xl border border-borda p-4 shadow-cartao" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-64 flex-[2] items-center gap-2 rounded-lg border border-borda-forte bg-white px-3 py-2 focus-within:border-aero-500">
            <Search size={16} className="text-texto-suave" aria-hidden="true" />
            <span className="sr-only">Buscar formulário</span>
            <input
              type="search"
              value={filtro.busca}
              onChange={(e) => filtrar('busca', e.target.value)}
              placeholder="Buscar pelo título ou texto de abertura"
              className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
            />
          </label>

          <div className="min-w-44 flex-1">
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

          <div className="min-w-44 flex-1">
            <label htmlFor="filtro-disparos" className={classeRotulo}>
              Disparos
            </label>
            <select
              id="filtro-disparos"
              value={filtro.disparos}
              onChange={(e) => filtrar('disparos', e.target.value as UsoEmDisparos)}
              className={classeSelect}
            >
              {OPCOES_DISPAROS.map((opcao) => (
                <option key={opcao.valor} value={opcao.valor}>
                  {opcao.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-borda-forte pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <p id="rotulo-status" className={`${classeRotulo} mb-0`}>
              Status
            </p>
            <div role="group" aria-labelledby="rotulo-status">
              <SeletorDeChips opcoes={OPCOES_STATUS} selecionados={filtro.status} onChange={(status) => filtrar('status', status)} />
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
          Não foi possível carregar os formulários.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">
            Tentar de novo
          </button>
        </p>
      )}

      <AvisoSucesso mensagem={aviso} onFechar={() => setAviso('')} />

      {mudarStatus.isError && !paraExcluir && (
        <p role="alert" className="rounded-lg bg-perigo-fundo px-4 py-2.5 text-sm text-perigo">
          {mudarStatus.error.message}
        </p>
      )}

      <div className="pilha entrar rounded-lg" style={{ '--ordem': 5 } as CSSProperties}>
        <div className="papel overflow-x-auto rounded-lg border border-borda shadow-cartao">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-borda bg-papel-2 text-left">
                {COLUNAS.map((coluna, i) => (
                  <th
                    key={coluna}
                    className={`px-4 py-2.5 font-mono text-[0.68rem] font-medium tracking-[0.1em] text-texto-suave uppercase ${i === 3 ? 'text-center' : ''} ${coluna === 'Ações' ? 'sr-only' : ''}`}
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

              {data?.itens.map((formulario, indice) => {
                const novo = formulario.idFormulario === destaque?.idDestaque
                const arquivado = formulario.status === StatusFormulario.Arquivado
                return (
                  <tr
                    key={formulario.idFormulario}
                    style={{ '--ordem': indice } as CSSProperties}
                    className={`entrar-linha border-b border-borda align-top transition-colors last:border-0 hover:bg-pasta-100/60 ${
                      novo ? 'bg-ok-fundo/70 shadow-[inset_4px_0_0_var(--color-ok)]' : ''
                    }`}
                  >
                    <td className="max-w-md px-4 py-3">
                      <p className="font-medium leading-snug text-aero-800">
                        {formulario.titulo}
                        {novo && (
                          <span className="ml-2 inline-block rounded bg-ok px-1.5 py-0.5 align-middle font-mono text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                            {destaque?.rotulo}
                          </span>
                        )}
                      </p>
                      {formulario.descricao && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-texto-suave">
                          <TextoRico texto={formulario.descricao} />
                        </p>
                      )}
                      <p className="mt-1.5 flex items-center gap-3 text-xs text-texto-suave">
                        <span className="inline-flex items-center gap-1">
                          <ListChecks size={13} aria-hidden="true" />
                          {formulario.quantidadePerguntas} {formulario.quantidadePerguntas === 1 ? 'pergunta' : 'perguntas'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} aria-hidden="true" />~{formulario.minutosEstimados} min
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusFormularioBadge status={formulario.status} />
                    </td>
                    <td className="max-w-64 px-4 py-3">
                      {formulario.etiquetas.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {formulario.etiquetas.map((e) => (
                            <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-texto-suave">Sem etiqueta</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {formulario.quantidadeDisparos ? (
                        <>
                          <span className="font-medium tabular-nums text-texto">{formulario.quantidadeDisparos}</span>
                          {formulario.ultimoDisparo && (
                            <span className="block text-[0.7rem] whitespace-nowrap text-texto-suave">
                              último {formatarData(formulario.ultimoDisparo)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-texto-suave/60" aria-label="nenhum">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-texto-suave">{formatarData(formulario.dataCriacao)}</td>
                    <td className="w-px px-2 py-2.5">
                      <AcoesDaLinha
                        nome={formulario.titulo}
                        editarEm={`/formularios/${formulario.idFormulario}/editar`}
                        onExcluir={() => abrirExclusao(formulario)}
                      >
                        {formulario.quantidadeDisparos > 0 && (
                          <Link
                            to={`/resultados/${formulario.idFormulario}`}
                            aria-label={`Ver resultados de ${formulario.titulo}`}
                            title="Ver resultados"
                            className={classeBotaoDaLinha}
                          >
                            <ChartColumn size={15} aria-hidden="true" />
                          </Link>
                        )}
                        {formulario.status !== StatusFormulario.Rascunho && (
                          <button
                            type="button"
                            onClick={() => alternarArquivo(formulario)}
                            disabled={mudarStatus.isPending}
                            aria-label={`${arquivado ? 'Desarquivar' : 'Arquivar'} ${formulario.titulo}`}
                            title={arquivado ? 'Desarquivar' : 'Arquivar'}
                            className={classeBotaoDaLinha}
                          >
                            {arquivado ? <ArchiveRestore size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
                          </button>
                        )}
                      </AcoesDaLinha>
                    </td>
                  </tr>
                )
              })}

              {data && data.itens.length === 0 && (
                <tr>
                  <td colSpan={COLUNAS.length} className="px-4 py-12 text-center">
                    {temFiltro ? (
                      <>
                        <p className="text-texto-suave">Nenhum formulário com esses filtros.</p>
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
                        <p className="text-texto-suave">Nenhum formulário ainda.</p>
                        <NavLink to="/formularios/criar" className="mt-2 inline-block text-sm font-semibold text-aero-600 underline underline-offset-2">
                          Criar o primeiro formulário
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
        titulo="Excluir formulário"
        nome={paraExcluir?.titulo ?? ''}
        pendente={excluir.isPending || mudarStatus.isPending}
        erro={excluir.isError ? excluir.error.message : mudarStatus.isError ? mudarStatus.error.message : undefined}
        bloqueio={
          paraExcluir && paraExcluir.quantidadeDisparos > 0 ? (
            <>
              <p className="font-semibold">Esse formulário não pode ser excluído.</p>
              <p className="mt-1">
                Ele já foi usado em {plural(paraExcluir.quantidadeDisparos, 'disparo', 'disparos')} e as respostas dos egressos dependem dele.
                {paraExcluir.status === StatusFormulario.Arquivado
                  ? ' Ele já está arquivado.'
                  : ' Você pode arquivar: ele sai das opções de disparo, mas as respostas continuam guardadas.'}
              </p>
            </>
          ) : undefined
        }
        alternativa={
          paraExcluir && paraExcluir.status !== StatusFormulario.Arquivado
            ? { rotulo: 'Arquivar', onClick: () => alternarArquivo(paraExcluir, () => setParaExcluir(null)) }
            : undefined
        }
        consequencia={
          <p>Ele nunca foi disparado. As perguntas dele continuam no banco de perguntas.</p>
        }
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
