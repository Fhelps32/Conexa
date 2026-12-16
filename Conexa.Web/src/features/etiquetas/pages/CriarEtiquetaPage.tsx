import { useState, type CSSProperties, type FormEvent } from 'react'
import { CircleAlert, LoaderCircle, RotateCcw, Save } from 'lucide-react'
import {
  rotuloSituacao,
  rotuloStatusFormulario,
  rotuloTipoEtiqueta,
  rotuloTipoPergunta,
  Situacao,
  type Etiqueta,
} from '@/domain'
import { Campo } from '@/shared/components/Campo'
import { classeEntrada } from '@/shared/components/estilos'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { SeletorDeChips } from '@/shared/components/SeletorDeChips'
import { SeletorPesquisavel } from '@/shared/components/SeletorPesquisavel'
import { ErroDeCampo } from '@/shared/utils/erros'
import { semChave } from '@/shared/utils/objeto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { EtiquetaCriada } from '../components/EtiquetaCriada'
import { EtiquetaVisual } from '../components/EtiquetaVisual'
import { SeletorDeCor } from '../components/SeletorDeCor'
import { SeletorDeTipo } from '../components/SeletorDeTipo'
import { useCriarEtiqueta } from '../hooks/useCriarEtiqueta'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import type { ErrosEtiqueta, RascunhoEtiqueta } from '../types'
import { LIMITE_DESCRICAO, LIMITE_TITULO, validarEtiqueta } from '../validacao'

const RASCUNHO_VAZIO: RascunhoEtiqueta = {
  titulo: '',
  cor: 6,
  descricao: '',
  idsCursos: [],
  idsFormularios: [],
  idsPerguntas: [],
  periodosLetivos: [],
  situacoes: [],
}

const OPCOES_SITUACAO = Object.values(Situacao).map((valor) => ({ valor, rotulo: rotuloSituacao[valor] }))

const ORDEM_DOS_CAMPOS: (keyof RascunhoEtiqueta)[] = ['titulo', 'tipo', 'descricao', 'situacoes']

function plural(quantidade: number, singular: string, pluralizado: string) {
  return `${quantidade} ${quantidade === 1 ? singular : pluralizado}`
}

export function CriarEtiquetaPage() {
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosEtiqueta>({})
  const [criada, setCriada] = useState<Etiqueta | null>(null)

  const opcoes = useOpcoesEtiqueta()
  const criar = useCriarEtiqueta()

  const validacao = validarEtiqueta(rascunho)
  const erros: ErrosEtiqueta = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  const cursos = opcoes.data?.cursos ?? []
  const nomesDosCursos = cursos.filter((c) => rascunho.idsCursos.includes(c.idCurso)).map((c) => c.nome)
  const resumoDosCursos =
    nomesDosCursos.length === 0 ? undefined : nomesDosCursos.length === 1 ? nomesDosCursos[0] : `${nomesDosCursos.length} cursos`
  const subtituloDaPrevia = [rascunho.tipo && rotuloTipoEtiqueta[rascunho.tipo], resumoDosCursos].filter(Boolean).join(' · ')

  function atualizar<K extends keyof RascunhoEtiqueta>(campo: K, valor: RascunhoEtiqueta[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    setErrosDoServidor((atuais) => semChave(atuais, campo))
    setCriada(null)
  }

  function focarPrimeiroErro(errosAtuais: ErrosEtiqueta) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(campo)?.focus()
  }

  function limpar() {
    setRascunho(RASCUNHO_VAZIO)
    setTentouEnviar(false)
    setErrosDoServidor({})
    criar.reset()
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    setTentouEnviar(true)

    if (!validacao.valido) {
      focarPrimeiroErro(validacao.erros)
      return
    }

    criar.mutate(validacao.dados, {
      onSuccess: (etiqueta) => {
        setCriada(etiqueta)
        setRascunho(RASCUNHO_VAZIO)
        setTentouEnviar(false)
      },
      onError: (erro) => {
        if (erro instanceof ErroDeCampo) {
          const novos = { [erro.campo]: erro.message }
          setErrosDoServidor(novos)
          focarPrimeiroErro(novos)
        }
      },
    })
  }

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Nova etiqueta</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Criar etiqueta</h1>
        <p className="mt-1 max-w-2xl text-sm text-texto-suave">
          Uma etiqueta guarda um público (cursos, períodos e situações) e o liga aos formulários e perguntas do mesmo tema. Depois ela ajuda a montar os disparos.
        </p>
      </header>

      {criada ? (
        <EtiquetaCriada
          etiqueta={criada}
          opcoes={opcoes.data}
          onCriarOutra={() => {
            setCriada(null)
            criar.reset()
          }}
        />
      ) : (
        <>
          {criar.isError && !(criar.error instanceof ErroDeCampo) && (
            <p role="alert" className="flex items-center gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
              <CircleAlert size={18} aria-hidden="true" />
              Não foi possível salvar a etiqueta. Tente de novo.
            </p>
          )}

          <form noValidate onSubmit={enviar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
            <div className="space-y-5">
              <SecaoFormulario numero={1} titulo="Identificação" descricao="Como a etiqueta aparece no sistema." cor="var(--color-div-6)">
                <Campo
                  id="titulo"
                  rotulo="Título"
                  obrigatorio
                  erro={erros.titulo}
                  extra={
                    <span className="font-mono text-[0.68rem] font-normal text-texto-suave">
                      {rascunho.titulo.length}/{LIMITE_TITULO}
                    </span>
                  }
                >
                  {(atributos) => (
                    <input
                      {...atributos}
                      type="text"
                      value={rascunho.titulo}
                      maxLength={LIMITE_TITULO}
                      onChange={(e) => atualizar('titulo', e.target.value)}
                      placeholder="Ex.: Atuando na área"
                      autoComplete="off"
                      className={classeEntrada}
                    />
                  )}
                </Campo>

                <Campo id="tipo" rotulo="Tipo" obrigatorio grupo erro={erros.tipo}>
                  {(atributos) => <SeletorDeTipo valor={rascunho.tipo} onChange={(tipo) => atualizar('tipo', tipo)} atributos={atributos} />}
                </Campo>

                <Campo id="cor" rotulo="Cor" grupo ajuda="A cor da etiqueta nas listas e nos filtros.">
                  {() => <SeletorDeCor valor={rascunho.cor} onChange={(cor) => atualizar('cor', cor)} />}
                </Campo>

                <Campo
                  id="descricao"
                  rotulo="Descrição"
                  erro={erros.descricao}
                  ajuda="Explique quando usar a etiqueta, para o resto da equipe."
                  extra={
                    <span className="font-mono text-[0.68rem] font-normal text-texto-suave">
                      {rascunho.descricao.length}/{LIMITE_DESCRICAO}
                    </span>
                  }
                >
                  {(atributos) => (
                    <textarea
                      {...atributos}
                      rows={3}
                      value={rascunho.descricao}
                      maxLength={LIMITE_DESCRICAO}
                      onChange={(e) => atualizar('descricao', e.target.value)}
                      placeholder="Ex.: Egressos que trabalham em algo ligado ao curso que fizeram."
                      className={`${classeEntrada} resize-y`}
                    />
                  )}
                </Campo>
              </SecaoFormulario>

              <SecaoFormulario numero={2} titulo="Público" descricao="Para quais egressos a etiqueta faz sentido." cor="var(--color-div-4)">
                <Campo
                  id="situacoes"
                  rotulo="Situações"
                  obrigatorio
                  grupo
                  erro={erros.situacoes}
                  extra={
                    <button
                      type="button"
                      onClick={() =>
                        atualizar(
                          'situacoes',
                          rascunho.situacoes.length === OPCOES_SITUACAO.length ? [] : OPCOES_SITUACAO.map((o) => o.valor),
                        )
                      }
                      className="cursor-pointer text-xs font-medium text-aero-600 underline underline-offset-2 hover:text-aero-800"
                    >
                      {rascunho.situacoes.length === OPCOES_SITUACAO.length ? 'Limpar' : 'Marcar todas'}
                    </button>
                  }
                >
                  {() => (
                    <SeletorDeChips
                      opcoes={OPCOES_SITUACAO}
                      selecionados={rascunho.situacoes}
                      onChange={(situacoes) => atualizar('situacoes', situacoes)}
                      invalido={Boolean(erros.situacoes)}
                    />
                  )}
                </Campo>

                <Campo id="cursos" rotulo="Cursos específicos" ajuda="Sem nenhum marcado, vale para todos os cursos.">
                  {(atributos) => (
                    <SeletorPesquisavel
                      atributos={atributos}
                      placeholder="Pesquisar cursos"
                      carregando={opcoes.isPending}
                      itens={cursos.map((c) => ({ id: c.idCurso, titulo: c.nome }))}
                      selecionados={rascunho.idsCursos}
                      onChange={(ids) => atualizar('idsCursos', ids)}
                    />
                  )}
                </Campo>

                <Campo id="periodos" rotulo="Períodos letivos" grupo ajuda="Sem nenhum marcado, vale para todos os períodos.">
                  {() =>
                    opcoes.isPending ? (
                      <div className="h-8 w-64 animate-pulse rounded-full bg-papel-3" />
                    ) : (
                      <SeletorDeChips
                        opcoes={(opcoes.data?.periodosLetivos ?? []).map((p) => ({ valor: p, rotulo: p }))}
                        selecionados={rascunho.periodosLetivos}
                        onChange={(periodos) => atualizar('periodosLetivos', periodos)}
                      />
                    )
                  }
                </Campo>
              </SecaoFormulario>

              <SecaoFormulario
                numero={3}
                titulo="Vínculos"
                descricao="Já deixe a etiqueta presa a formulários e perguntas, se quiser."
                cor="var(--color-div-2)"
              >
                <Campo id="formularios" rotulo="Formulários">
                  {(atributos) => (
                    <SeletorPesquisavel
                      atributos={atributos}
                      placeholder="Pesquisar formulários"
                      carregando={opcoes.isPending}
                      itens={(opcoes.data?.formularios ?? []).map((f) => ({
                        id: f.idFormulario,
                        titulo: f.titulo,
                        detalhe: `${rotuloStatusFormulario[f.status]} · ${plural(f.quantidadePerguntas, 'pergunta', 'perguntas')}`,
                      }))}
                      selecionados={rascunho.idsFormularios}
                      onChange={(ids) => atualizar('idsFormularios', ids)}
                    />
                  )}
                </Campo>

                <Campo id="perguntas" rotulo="Perguntas">
                  {(atributos) => (
                    <SeletorPesquisavel
                      atributos={atributos}
                      placeholder="Pesquisar perguntas"
                      carregando={opcoes.isPending}
                      itens={(opcoes.data?.perguntas ?? []).map((p) => ({
                        id: p.idPergunta,
                        titulo: textoSemFormatacao(p.texto),
                        detalhe: rotuloTipoPergunta[p.tipo],
                      }))}
                      selecionados={rascunho.idsPerguntas}
                      onChange={(ids) => atualizar('idsPerguntas', ids)}
                    />
                  )}
                </Campo>
              </SecaoFormulario>
            </div>

            <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 4 } as CSSProperties}>
              <div className="ficha-pautada fita rounded-xl border border-borda p-5 shadow-papel">
                <p className="font-mono text-[0.68rem] tracking-[0.12em] text-texto-suave uppercase">Prévia</p>
                <div className="mt-4 mb-2">
                  <EtiquetaVisual
                    grande
                    titulo={rascunho.titulo.trim() || 'Título da etiqueta'}
                    cor={rascunho.cor}
                    subtitulo={subtituloDaPrevia || 'Genérica ou específica'}
                  />
                </div>
                {rascunho.descricao.trim() && <p className="mt-3 text-sm text-texto-suave">{rascunho.descricao.trim()}</p>}

                <dl className="mt-5 space-y-2 border-t border-dashed border-borda-forte pt-4 text-sm">
                  {[
                    ['Situações', rascunho.situacoes.length ? rascunho.situacoes.map((s) => rotuloSituacao[s]).join(', ') : '—'],
                    ['Cursos', nomesDosCursos.length ? nomesDosCursos.join(', ') : 'Todos'],
                    ['Períodos', rascunho.periodosLetivos.length ? rascunho.periodosLetivos.join(', ') : 'Todos'],
                    ['Formulários', plural(rascunho.idsFormularios.length, 'vinculado', 'vinculados')],
                    ['Perguntas', plural(rascunho.idsPerguntas.length, 'vinculada', 'vinculadas')],
                  ].map(([termo, valor]) => (
                    <div key={termo} className="flex justify-between gap-3">
                      <dt className="text-texto-suave">{termo}</dt>
                      <dd className="text-right font-medium text-texto">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {quantidadeDeErros > 0 && (
                <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
                  <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {quantidadeDeErros === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${quantidadeDeErros} campos.`}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={criar.isPending}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-white shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70"
                >
                  {criar.isPending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
                  {criar.isPending ? 'Salvando…' : 'Salvar etiqueta'}
                </button>
                <button
                  type="button"
                  onClick={limpar}
                  disabled={criar.isPending}
                  aria-label="Limpar formulário"
                  title="Limpar formulário"
                  className="grid size-10 cursor-pointer place-items-center rounded-lg border border-borda-forte bg-white text-texto-suave transition-colors hover:text-aero-800 disabled:opacity-50"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
              </div>
            </aside>
          </form>
        </>
      )}
    </section>
  )
}
