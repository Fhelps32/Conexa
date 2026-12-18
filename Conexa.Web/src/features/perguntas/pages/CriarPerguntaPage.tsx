import { useState } from 'react'
import { FormularioDePergunta } from '../components/FormularioDePergunta'
import { PerguntaCriada } from '../components/PerguntaCriada'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import type { PerguntaCriadaInfo } from '../types'

export function CriarPerguntaPage() {
  const [criada, setCriada] = useState<PerguntaCriadaInfo | null>(null)
  const [versao, setVersao] = useState(0)
  const opcoes = useOpcoesPergunta()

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
          etiquetas={opcoes.data?.etiquetas ?? []}
          onCriarOutra={() => {
            setCriada(null)
            setVersao((v) => v + 1)
          }}
        />
      ) : (
        <FormularioDePergunta key={versao} onCriada={setCriada} />
      )}
    </section>
  )
}
