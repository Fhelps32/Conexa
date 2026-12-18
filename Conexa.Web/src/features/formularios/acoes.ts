import { FilePen, Save, Send } from 'lucide-react'
import { StatusFormulario } from '@/domain'
import type { AcaoDeSalvar } from './components/EditorDeFormulario'

export const ACAO_PUBLICAR: AcaoDeSalvar = {
  status: StatusFormulario.Publicado,
  rotulo: 'Publicar formulário',
  rotuloPendente: 'Publicando…',
  icone: Send,
}

export const ACAO_RASCUNHO: AcaoDeSalvar = {
  status: StatusFormulario.Rascunho,
  rotulo: 'Salvar rascunho',
  rotuloPendente: 'Salvando…',
  icone: FilePen,
}

export const ACAO_VOLTAR_RASCUNHO: AcaoDeSalvar = {
  status: StatusFormulario.Rascunho,
  rotulo: 'Voltar para rascunho',
  rotuloPendente: 'Salvando…',
  icone: FilePen,
}

export function acaoSalvarAlteracoes(status: StatusFormulario): AcaoDeSalvar {
  return { status, rotulo: 'Salvar alterações', rotuloPendente: 'Salvando…', icone: Save }
}

export function acoesDaEdicao(status: StatusFormulario, jaDisparado: boolean): AcaoDeSalvar[] {
  if (status === StatusFormulario.Rascunho) return [ACAO_PUBLICAR, ACAO_RASCUNHO]
  if (status === StatusFormulario.Publicado && !jaDisparado) return [acaoSalvarAlteracoes(status), ACAO_VOLTAR_RASCUNHO]
  return [acaoSalvarAlteracoes(status)]
}
