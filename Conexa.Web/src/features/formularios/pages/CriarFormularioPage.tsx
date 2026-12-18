import { useState, type CSSProperties, type FormEvent } from 'react'
import { CircleAlert, Clock, FilePen, ListChecks, LoaderCircle, RotateCcw, Send } from 'lucide-react'
import { rotuloTipoEtiqueta, StatusFormulario } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { FormularioDePergunta } from '@/features/perguntas/components/FormularioDePergunta'
import { Campo } from '@/shared/components/Campo'
import { Dialogo } from '@/shared/components/Dialogo'
import { EditorTextoRico } from '@/shared/components/EditorTextoRico'
import { classeEntrada } from '@/shared/components/estilos'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { SeletorPesquisavel } from '@/shared/components/SeletorPesquisavel'
import { ErroDeCampo } from '@/shared/utils/erros'
import { semChave } from '@/shared/utils/objeto'
import { BancoDePerguntas } from '../components/BancoDePerguntas'
import { FormularioCriado } from '../components/FormularioCriado'
import { PerguntasDoFormulario } from '../components/PerguntasDoFormulario'
import { PreviaFormulario } from '../components/PreviaFormulario'
import { useCriarFormulario } from '../hooks/useCriarFormulario'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { minutosEstimados } from '../regras'
import type { ErrosFormulario, FormularioCriadoInfo, PerguntaDisponivel, RascunhoFormulario } from '../types'
import { LIMITE_DESCRICAO, LIMITE_PERGUNTAS, LIMITE_TITULO, validarFormulario } from '../validacao'

const RASCUNHO_VAZIO: RascunhoFormulario = { titulo: '', descricao: '', idsPerguntas: [], idsEtiquetas: [] }

const ORDEM_DOS_CAMPOS: (keyof ErrosFormulario)[] = ['titulo', 'descricao', 'perguntas']

export function CriarFormularioPage() {
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosFormulario>({})
  const [criado, setCriado] = useState<FormularioCriadoInfo | null>(null)
  const [statusEnviado, setStatusEnviado] = useState<StatusFormulario>(StatusFormulario.Publicado)
  const [textoNovaPergunta, setTextoNovaPergunta] = useState<string | null>(null)

  const opcoes = useOpcoesFormulario()
  const criar = useCriarFormulario()

  const validacao = validarFormulario(rascunho)
  const erros: ErrosFormulario = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  const etiquetas = opcoes.data?.etiquetas ?? []
  const banco = opcoes.data?.perguntas ?? []
  const porId = new Map(banco.map((p) => [p.idPergunta, p]))
  const escolhidas = rascunho.idsPerguntas.map((id) => porId.get(id)).filter((p): p is PerguntaDisponivel => Boolean(p))
  const disponiveis = banco.filter((p) => !rascunho.idsPerguntas.includes(p.idPergunta))
  const etiquetasEscolhidas = etiquetas.filter((e) => rascunho.idsEtiquetas.includes(e.idEtiqueta))
  const obrigatorias = escolhidas.filter((p) => p.obrigatoria).length

  function atualizar<K extends keyof RascunhoFormulario>(campo: K, valor: RascunhoFormulario[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    const chave = campo === 'idsPerguntas' ? 'perguntas' : campo
    setErrosDoServidor((atuais) => semChave(atuais, chave as keyof ErrosFormulario))
  }

  function adicionar(idPergunta: number) {
    if (rascunho.idsPerguntas.includes(idPergunta)) return
    atualizar('idsPerguntas', [...rascunho.idsPerguntas, idPergunta])
  }

  function adicionarDaJanela(idPergunta: number) {
    adicionar(idPergunta)
    setTextoNovaPergunta(null)
  }

  function mover(indice: number, destino: number) {
    const lista = [...rascunho.idsPerguntas]
    const [item] = lista.splice(indice, 1)
    lista.splice(destino, 0, item)
    atualizar('idsPerguntas', lista)
  }

  function remover(idPergunta: number) {
    atualizar(
      'idsPerguntas',
      rascunho.idsPerguntas.filter((id) => id !== idPergunta),
    )
  }

  function focarPrimeiroErro(errosAtuais: ErrosFormulario) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(campo)?.focus()
  }

  function limpar() {
    setRascunho(RASCUNHO_VAZIO)
    setTentouEnviar(false)
    setErrosDoServidor({})
    criar.reset()
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const botao = (evento.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const status = botao?.value === 'rascunho' ? StatusFormulario.Rascunho : StatusFormulario.Publicado
    setTentouEnviar(true)

    if (!validacao.valido) {
      focarPrimeiroErro(validacao.erros)
      return
    }

    setStatusEnviado(status)
    criar.mutate(
      { ...validacao.dados, status },
      {
        onSuccess: (formulario) => {
          setCriado(formulario)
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
      },
    )
  }

  const salvando = (status: StatusFormulario) => criar.isPending && statusEnviado === status

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Novo formulário</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Criar formulário</h1>
        <p className="mt-1 max-w-2xl text-sm text-texto-suave">
          Monte o formulário com perguntas do banco, na ordem em que o egresso vai responder. Depois de publicado, ele pode ir num disparo.
        </p>
      </header>

      {criado ? (
        <FormularioCriado
          formulario={criado}
          etiquetas={etiquetas}
          onCriarOutro={() => {
            setCriado(null)
            criar.reset()
          }}
        />
      ) : (
        <>
          {criar.isError && !(criar.error instanceof ErroDeCampo) && (
            <p role="alert" className="flex items-center gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
              <CircleAlert size={18} aria-hidden="true" />
              Não foi possível salvar o formulário. Tente de novo.
            </p>
          )}

          <form noValidate onSubmit={enviar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-5">
              <SecaoFormulario numero={1} titulo="Identificação" descricao="Como o formulário aparece para o egresso." cor="var(--color-div-3)">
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
                      placeholder="Ex.: Empregabilidade dos formados 2026"
                      className={classeEntrada}
                    />
                  )}
                </Campo>

                <Campo
                  id="descricao"
                  rotulo="Texto de abertura"
                  erro={erros.descricao}
                  ajuda="Aparece antes da primeira pergunta. Conte o objetivo e quanto tempo leva."
                  extra={
                    <span className="font-mono text-[0.68rem] font-normal text-texto-suave">
                      {rascunho.descricao.length}/{LIMITE_DESCRICAO}
                    </span>
                  }
                >
                  {(atributos) => (
                    <EditorTextoRico
                      atributos={atributos}
                      valor={rascunho.descricao}
                      onChange={(descricao) => atualizar('descricao', descricao)}
                      maxLength={LIMITE_DESCRICAO}
                      linhas={3}
                      placeholder="Ex.: Queremos saber como está sua **carreira** depois da UGB. Leva cerca de 3 minutos."
                    />
                  )}
                </Campo>

                <Campo id="etiquetas" rotulo="Etiquetas" ajuda="Os temas do formulário. As perguntas com as mesmas etiquetas aparecem como sugeridas.">
                  {(atributos) => (
                    <SeletorPesquisavel
                      atributos={atributos}
                      placeholder="Pesquisar etiquetas"
                      carregando={opcoes.isPending}
                      itens={etiquetas.map((e) => ({
                        id: e.idEtiqueta,
                        titulo: e.titulo,
                        detalhe: `${rotuloTipoEtiqueta[e.tipo]} · ${e.nomesCursos.length ? e.nomesCursos.join(', ') : 'Todos os cursos'}`,
                      }))}
                      selecionados={rascunho.idsEtiquetas}
                      onChange={(ids) => atualizar('idsEtiquetas', ids)}
                    />
                  )}
                </Campo>
              </SecaoFormulario>

              <SecaoFormulario
                numero={2}
                titulo="Perguntas"
                descricao="Escolha no banco e arrume a ordem. Para uma pergunta nova, crie antes na aba Perguntas."
                cor="var(--color-div-2)"
              >
                <div className="grid gap-5 2xl:grid-cols-2">
                  <Campo
                    id="perguntas"
                    rotulo="No formulário"
                    obrigatorio
                    grupo
                    erro={erros.perguntas}
                    extra={
                      <span className="font-mono text-[0.68rem] font-normal text-texto-suave">
                        {escolhidas.length}/{LIMITE_PERGUNTAS}
                      </span>
                    }
                  >
                    {() => (
                      <PerguntasDoFormulario
                        perguntas={escolhidas}
                        invalido={Boolean(erros.perguntas)}
                        onMover={mover}
                        onRemover={remover}
                      />
                    )}
                  </Campo>

                  <div>
                    <p className="mb-2 text-sm font-medium text-aero-800">Banco de perguntas</p>
                    <BancoDePerguntas
                      perguntas={disponiveis}
                      etiquetas={etiquetas}
                      idsEtiquetasDoFormulario={rascunho.idsEtiquetas}
                      carregando={opcoes.isPending}
                      onAdicionar={adicionar}
                      onCriar={setTextoNovaPergunta}
                    />
                  </div>
                </div>
              </SecaoFormulario>
            </div>

            <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 3 } as CSSProperties}>
              <div className="ficha-pautada fita rounded-xl border border-borda shadow-papel">
                <p className="px-5 pt-5 font-mono text-[0.68rem] tracking-[0.12em] text-texto-suave uppercase">Como o egresso vai ver</p>
                <div className="max-h-[50vh] overflow-y-auto px-5 pt-4 pb-5">
                  <PreviaFormulario titulo={rascunho.titulo} descricao={rascunho.descricao} perguntas={escolhidas} />
                </div>

                <dl className="grid grid-cols-2 gap-3 border-t border-dashed border-borda-forte px-5 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <ListChecks size={16} className="text-texto-suave" aria-hidden="true" />
                    <div>
                      <dt className="sr-only">Perguntas</dt>
                      <dd>
                        <span className="font-semibold text-aero-800">{escolhidas.length}</span>{' '}
                        <span className="text-texto-suave">{escolhidas.length === 1 ? 'pergunta' : 'perguntas'}</span>
                        {obrigatorias > 0 && <span className="block text-xs text-texto-suave">{obrigatorias} obrigatória{obrigatorias > 1 && 's'}</span>}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-texto-suave" aria-hidden="true" />
                    <div>
                      <dt className="sr-only">Tempo estimado</dt>
                      <dd>
                        <span className="font-semibold text-aero-800">{escolhidas.length ? `~${minutosEstimados(escolhidas)} min` : '—'}</span>
                        <span className="block text-xs text-texto-suave">para responder</span>
                      </dd>
                    </div>
                  </div>
                </dl>

                {etiquetasEscolhidas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-dashed border-borda-forte px-5 py-4">
                    {etiquetasEscolhidas.map((e) => (
                      <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
                    ))}
                  </div>
                )}
              </div>

              {quantidadeDeErros > 0 && (
                <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
                  <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {quantidadeDeErros === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${quantidadeDeErros} campos.`}
                </p>
              )}

              <div className="space-y-2">
                <button
                  type="submit"
                  value="publicar"
                  disabled={criar.isPending}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-white shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70"
                >
                  {salvando(StatusFormulario.Publicado) ? (
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send size={16} aria-hidden="true" />
                  )}
                  {salvando(StatusFormulario.Publicado) ? 'Publicando…' : 'Publicar formulário'}
                </button>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    value="rascunho"
                    disabled={criar.isPending}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-borda-forte bg-white px-4 py-2.5 text-sm font-semibold text-aero-800 transition-colors hover:border-aero-400 disabled:cursor-wait disabled:opacity-70"
                  >
                    {salvando(StatusFormulario.Rascunho) ? (
                      <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <FilePen size={16} aria-hidden="true" />
                    )}
                    {salvando(StatusFormulario.Rascunho) ? 'Salvando…' : 'Salvar rascunho'}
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
              </div>
            </aside>
          </form>

          <Dialogo
            aberto={textoNovaPergunta !== null}
            titulo="Nova pergunta"
            descricao="Ela entra no banco e já vai para o fim deste formulário."
            onFechar={() => setTextoNovaPergunta(null)}
          >
            <FormularioDePergunta
              textoInicial={textoNovaPergunta ?? ''}
              onCriada={(pergunta) => adicionarDaJanela(pergunta.idPergunta)}
              onUsarExistente={adicionarDaJanela}
            />
          </Dialogo>
        </>
      )}
    </section>
  )
}
