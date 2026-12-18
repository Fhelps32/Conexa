import { useState } from 'react'
import { useLocation } from 'react-router'
import { AvisoDeEdicao } from '@/shared/components/AvisoDeEdicao'
import { EdicaoCarregando } from '@/shared/components/EstadoDaEdicao'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { FormularioDePergunta } from '../components/FormularioDePergunta'
import { PerguntaCriada } from '../components/PerguntaCriada'
import { useCriarPergunta } from '../hooks/useCriarPergunta'
import { usePergunta } from '../hooks/useEdicaoPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import { rascunhoDaPergunta } from '../rascunho'
import type { PerguntaCriadaInfo } from '../types'

export function CriarPerguntaPage() {
  const { state } = useLocation()
  const [idOrigem, setIdOrigem] = useState((state as { idOrigem?: number } | null)?.idOrigem)
  const [criada, setCriada] = useState<PerguntaCriadaInfo | null>(null)
  const [versao, setVersao] = useState(0)
  const opcoes = useOpcoesPergunta()
  const criar = useCriarPergunta()
  const origem = usePergunta(idOrigem)
  const copia = idOrigem !== undefined && origem.data ? origem.data : undefined

  return (
    <section className="space-y-6">
      <header>
        <span className="rotulo">Nova pergunta</span>
        <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">{copia ? 'Duplicar pergunta' : 'Criar pergunta'}</h1>
        <p className="mt-1 max-w-2xl text-sm text-texto-suave">
          A pergunta entra no banco e pode ser usada em qualquer formulário. As etiquetas dizem de que tema ela trata.
        </p>
      </header>

      {criada ? (
        <PerguntaCriada
          pergunta={criada}
          etiquetas={opcoes.data?.etiquetas ?? []}
          onCriarOutra={() => {
            setCriada(null)
            setIdOrigem(undefined)
            setVersao((v) => v + 1)
          }}
        />
      ) : idOrigem !== undefined && origem.isPending ? (
        <EdicaoCarregando />
      ) : (
        <FormularioDePergunta
          key={`${versao}-${copia?.idPergunta ?? 'nova'}`}
          inicial={copia ? rascunhoDaPergunta(copia) : undefined}
          aviso={
            copia && (
              <AvisoDeEdicao>
                <p className="font-semibold">Cópia de “{textoSemFormatacao(copia.texto)}”.</p>
                <p>Mude o enunciado antes de salvar: o banco não aceita duas perguntas com o mesmo texto. A original continua como está.</p>
              </AvisoDeEdicao>
            )
          }
          onSalvar={async (dados) => setCriada(await criar.mutateAsync(dados))}
        />
      )}
    </section>
  )
}
