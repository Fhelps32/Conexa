import type { FormularioCriadoInfo, RascunhoFormulario } from './types'

export const RASCUNHO_FORMULARIO_VAZIO: RascunhoFormulario = { titulo: '', descricao: '', idsPerguntas: [], idsEtiquetas: [] }

export function rascunhoDoFormulario(formulario: FormularioCriadoInfo): RascunhoFormulario {
  return {
    titulo: formulario.titulo,
    descricao: formulario.descricao ?? '',
    idsPerguntas: [...formulario.idsPerguntas],
    idsEtiquetas: [...formulario.idsEtiquetas],
  }
}
