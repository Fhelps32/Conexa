import { useNavigate, useParams } from 'react-router'
import { Copy } from 'lucide-react'
import { AvisoDeEdicao } from '@/shared/components/AvisoDeEdicao'
import { CabecalhoDaEdicao, EdicaoCarregando, EdicaoNaoEncontrada } from '@/shared/components/EstadoDaEdicao'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { FormularioDePergunta } from '../components/FormularioDePergunta'
import { useAtualizarPergunta, usePergunta } from '../hooks/useEdicaoPergunta'
import { rascunhoDaPergunta } from '../rascunho'

const LISTA = '/perguntas/lista'

function listarTitulos(titulos: string[]) {
  return titulos.map((t) => `“${t}”`).join(', ')
}

export function EditarPerguntaPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const pergunta = usePergunta(Number.isInteger(id) ? id : undefined)
  const atualizar = useAtualizarPergunta()

  if (!Number.isInteger(id) || pergunta.data === null) {
    return <EdicaoNaoEncontrada mensagem="Essa pergunta não existe." voltarPara={LISTA} />
  }
  if (!pergunta.data) return <EdicaoCarregando />

  const { formularios } = pergunta.data
  const disparados = formularios.filter((f) => f.disparado)
  const travada = disparados.length > 0

  return (
    <section className="space-y-6">
      <CabecalhoDaEdicao
        rotulo="Editar pergunta"
        titulo={textoSemFormatacao(pergunta.data.texto)}
        descricao="As mudanças valem para o banco de perguntas e para os formulários que ainda não foram disparados."
        voltarPara={LISTA}
      />

      <FormularioDePergunta
        key={pergunta.data.idPergunta}
        idPergunta={id}
        inicial={rascunhoDaPergunta(pergunta.data)}
        travada={travada}
        textoBotao="Salvar alterações"
        rotuloLimpar="Desfazer alterações"
        aviso={
          travada ? (
            <AvisoDeEdicao travado>
              <p className="font-semibold">
                Essa pergunta já foi enviada aos egressos em {listarTitulos(disparados.map((f) => f.titulo))}.
              </p>
              <p>
                O enunciado e o jeito de responder ficam travados, para não mudar o sentido das respostas que já chegaram. Dá para mudar o texto de apoio e as etiquetas.
              </p>
              <button
                type="button"
                onClick={() => navigate('/perguntas/criar', { state: { idOrigem: id } })}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-pasta-400 bg-white px-3 py-1.5 text-sm font-semibold text-pasta-700 transition-colors hover:bg-pasta-100"
              >
                <Copy size={15} aria-hidden="true" />
                Duplicar e editar
              </button>
            </AvisoDeEdicao>
          ) : formularios.length > 0 ? (
            <AvisoDeEdicao>
              <p>
                Essa pergunta está em {listarTitulos(formularios.map((f) => f.titulo))}. Eles ainda não foram disparados, então as mudanças aparecem neles também.
              </p>
            </AvisoDeEdicao>
          ) : undefined
        }
        onSalvar={async (dados) => {
          await atualizar.mutateAsync({ id, dados })
          navigate(LISTA, { state: { idDestaque: id, rotulo: 'Editada', mensagem: 'A pergunta foi atualizada.' } })
        }}
      />
    </section>
  )
}
