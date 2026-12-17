import type { Etiqueta, Pessoa, Turma } from '@/domain'

export function pessoaNaEtiqueta(pessoa: Pessoa, turma: Turma | undefined, etiqueta: Etiqueta): boolean {
  if (!turma) return false
  const cursoOk = etiqueta.idsCursos.length === 0 || etiqueta.idsCursos.includes(turma.idCurso)
  const periodoOk = etiqueta.periodosLetivos.length === 0 || etiqueta.periodosLetivos.includes(turma.periodoLetivo)
  return cursoOk && periodoOk && etiqueta.situacoes.includes(pessoa.situacao)
}
