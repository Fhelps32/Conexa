import { useState } from 'react'
import type { Etiqueta } from '@/domain'
import { EtiquetaCriada } from '../components/EtiquetaCriada'
import { FormularioDeEtiqueta } from '../components/FormularioDeEtiqueta'
import { useCriarEtiqueta } from '../hooks/useCriarEtiqueta'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import { RASCUNHO_ETIQUETA_VAZIO } from '../rascunho'

export function CriarEtiquetaPage() {
  const [criada, setCriada] = useState<Etiqueta | null>(null)
  const opcoes = useOpcoesEtiqueta()
  const criar = useCriarEtiqueta()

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
        <EtiquetaCriada etiqueta={criada} opcoes={opcoes.data} onCriarOutra={() => setCriada(null)} />
      ) : (
        <FormularioDeEtiqueta
          inicial={RASCUNHO_ETIQUETA_VAZIO}
          textoBotao="Salvar etiqueta"
          rotuloLimpar="Limpar formulário"
          onSalvar={async (dados) => setCriada(await criar.mutateAsync(dados))}
        />
      )}
    </section>
  )
}
