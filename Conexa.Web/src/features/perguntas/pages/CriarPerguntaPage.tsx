import { useState, type CSSProperties, type FormEvent } from 'react'
import { CircleAlert, LoaderCircle, RotateCcw, Save } from 'lucide-react'
import { rotuloTipoEtiqueta, TipoPergunta } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { Campo } from '@/shared/components/Campo'
import { EditorTextoRico } from '@/shared/components/EditorTextoRico'
import { classeEntrada } from '@/shared/components/estilos'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { SeletorPesquisavel } from '@/shared/components/SeletorPesquisavel'
import { ErroDeCampo } from '@/shared/utils/erros'
import { semChave } from '@/shared/utils/objeto'
import { ConfigEscala } from '../components/ConfigEscala'
import { EditorDeOpcoes } from '../components/EditorDeOpcoes'
import { PerguntaCriada } from '../components/PerguntaCriada'
import { PreviaPergunta } from '../components/PreviaPergunta'
import { SeletorTipoPergunta } from '../components/SeletorTipoPergunta'
import { useCriarPergunta } from '../hooks/useCriarPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import { temOpcoes } from '../regras'
import type { ErrosPergunta, PerguntaCriadaInfo, RascunhoPergunta } from '../types'
import { LIMITE_AJUDA, LIMITE_TEXTO, validarPergunta } from '../validacao'

const RASCUNHO_VAZIO: RascunhoPergunta = {
  texto: '',
  ajuda: '',
  obrigatoria: true,
  opcoes: ['', ''],
  escala: { minimo: 1, maximo: 5, rotuloMinimo: '', rotuloMaximo: '' },
  idsEtiquetas: [],
}

const ORDEM_DOS_CAMPOS: (keyof RascunhoPergunta)[] = ['texto', 'ajuda', 'tipo', 'opcoes', 'escala']

const FOCO_DO_CAMPO: Partial<Record<keyof RascunhoPergunta, string>> = {
  opcoes: 'opcao-0',
  escala: 'escala-minimo',
}

export function CriarPerguntaPage() {
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosPergunta>({})
  const [criada, setCriada] = useState<PerguntaCriadaInfo | null>(null)

  const opcoes = useOpcoesPergunta()
  const criar = useCriarPergunta()

  const validacao = validarPergunta(rascunho)
  const erros: ErrosPergunta = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  const etiquetas = opcoes.data?.etiquetas ?? []
  const etiquetasEscolhidas = etiquetas.filter((e) => rascunho.idsEtiquetas.includes(e.idEtiqueta))

  function atualizar<K extends keyof RascunhoPergunta>(campo: K, valor: RascunhoPergunta[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    setErrosDoServidor((atuais) => semChave(atuais, campo))
  }

  function focarPrimeiroErro(errosAtuais: ErrosPergunta) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(FOCO_DO_CAMPO[campo] ?? campo)?.focus()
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
      onSuccess: (pergunta) => {
        setCriada(pergunta)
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
        <span className="rotulo">Nova pergunta</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">Criar pergunta</h1>
        <p className="mt-1 max-w-2xl text-sm text-texto-suave">
          A pergunta entra no banco e pode ser usada em qualquer formulário. As etiquetas dizem de que tema ela trata.
        </p>
      </header>

      {criada ? (
        <PerguntaCriada
          pergunta={criada}
          etiquetas={etiquetas}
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
              Não foi possível salvar a pergunta. Tente de novo.
            </p>
          )}

          <form noValidate onSubmit={enviar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-5">
              <SecaoFormulario numero={1} titulo="Enunciado" descricao="O que o egresso vai ler." cor="var(--color-div-2)">
                <Campo
                  id="texto"
                  rotulo="Texto da pergunta"
                  obrigatorio
                  erro={erros.texto}
                  ajuda="Selecione um trecho e use os botões, ou Ctrl+B, Ctrl+I e Ctrl+U."
                  extra={
                    <span className="font-mono text-[0.68rem] font-normal text-texto-suave">
                      {rascunho.texto.length}/{LIMITE_TEXTO}
                    </span>
                  }
                >
                  {(atributos) => (
                    <EditorTextoRico
                      atributos={atributos}
                      valor={rascunho.texto}
                      onChange={(texto) => atualizar('texto', texto)}
                      maxLength={LIMITE_TEXTO}
                      placeholder="Ex.: Você está **trabalhando na área** em que se formou?"
                    />
                  )}
                </Campo>

                <Campo
                  id="ajuda"
                  rotulo="Texto de apoio"
                  erro={erros.ajuda}
                  ajuda="Aparece menor, embaixo do enunciado. Bom para explicar ou dar um exemplo."
                >
                  {(atributos) => (
                    <input
                      {...atributos}
                      type="text"
                      value={rascunho.ajuda}
                      maxLength={LIMITE_AJUDA}
                      onChange={(e) => atualizar('ajuda', e.target.value)}
                      placeholder="Ex.: Considere seu trabalho principal."
                      className={classeEntrada}
                    />
                  )}
                </Campo>
              </SecaoFormulario>

              <SecaoFormulario numero={2} titulo="Resposta" descricao="Como o egresso vai responder." cor="var(--color-div-6)">
                <Campo id="tipo" rotulo="Tipo de resposta" obrigatorio grupo erro={erros.tipo}>
                  {(atributos) => (
                    <SeletorTipoPergunta valor={rascunho.tipo} onChange={(tipo) => atualizar('tipo', tipo)} atributos={atributos} />
                  )}
                </Campo>

                {temOpcoes(rascunho.tipo) && (
                  <Campo id="opcoes" rotulo="Opções" obrigatorio grupo erro={erros.opcoes} ajuda="Enter cria a próxima opção.">
                    {() => (
                      <EditorDeOpcoes
                        opcoes={rascunho.opcoes}
                        onChange={(lista) => atualizar('opcoes', lista)}
                        multipla={rascunho.tipo === TipoPergunta.MultiplaEscolha}
                        invalido={Boolean(erros.opcoes)}
                      />
                    )}
                  </Campo>
                )}

                {rascunho.tipo === TipoPergunta.Nota && (
                  <Campo id="escala" rotulo="Escala" obrigatorio grupo erro={erros.escala}>
                    {() => <ConfigEscala escala={rascunho.escala} onChange={(escala) => atualizar('escala', escala)} />}
                  </Campo>
                )}

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-borda-forte bg-white px-4 py-3">
                  <span>
                    <span className="block text-sm font-medium text-aero-800">Resposta obrigatória</span>
                    <span className="block text-xs text-texto-suave">O egresso não consegue enviar o formulário sem responder.</span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={rascunho.obrigatoria}
                    onChange={(e) => atualizar('obrigatoria', e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-6 w-11 shrink-0 rounded-full bg-borda-forte transition-colors peer-checked:bg-aero-700 peer-focus-visible:ring-2 peer-focus-visible:ring-aero-300 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
                  />
                </label>
              </SecaoFormulario>

              <SecaoFormulario
                numero={3}
                titulo="Etiquetas"
                descricao="Os temas da pergunta. Ajudam a achar a pergunta e a montar disparos."
                cor="var(--color-div-4)"
              >
                <Campo id="etiquetas" rotulo="Etiquetas da pergunta">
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
            </div>

            <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 4 } as CSSProperties}>
              <div className="ficha-pautada fita rounded-xl border border-borda p-5 shadow-papel">
                <p className="mb-4 font-mono text-[0.68rem] tracking-[0.12em] text-texto-suave uppercase">Como o egresso vai ver</p>
                <PreviaPergunta
                  texto={rascunho.texto}
                  ajuda={rascunho.ajuda}
                  tipo={rascunho.tipo}
                  obrigatoria={rascunho.obrigatoria}
                  opcoes={rascunho.opcoes}
                  escala={rascunho.escala}
                />

                <div className="mt-5 border-t border-dashed border-borda-forte pt-4">
                  <p className="mb-2 text-xs text-texto-suave">Etiquetas</p>
                  {etiquetasEscolhidas.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {etiquetasEscolhidas.map((e) => (
                        <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-texto-suave">Nenhuma</p>
                  )}
                </div>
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
                  {criar.isPending ? 'Salvando…' : 'Salvar pergunta'}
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
