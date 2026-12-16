import { cursos, etiquetas, formularios, perguntas, turmas } from '@/mocks/db'
import { simularAtraso } from '@/mocks/utils'
import type { Etiqueta } from '@/domain'
import { ErroDeCampo } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import type { NovaEtiqueta, OpcoesEtiqueta } from '../types'
import type { EtiquetasService } from './EtiquetasService'

export class EtiquetasMockService implements EtiquetasService {
  async listar(): Promise<Etiqueta[]> {
    await simularAtraso()
    return [...etiquetas]
  }

  async obterOpcoes(): Promise<OpcoesEtiqueta> {
    await simularAtraso()
    const periodos = [...new Set(turmas.map((t) => t.periodoLetivo))].sort().reverse()

    return {
      cursos: cursos.map(({ idCurso, nome }) => ({ idCurso, nome })),
      periodosLetivos: periodos,
      formularios: [...formularios],
      perguntas: [...perguntas],
    }
  }

  async criar(dados: NovaEtiqueta): Promise<Etiqueta> {
    await simularAtraso(600)

    const repetida = etiquetas.some((e) => normalizar(e.titulo) === normalizar(dados.titulo))
    if (repetida) throw new ErroDeCampo('titulo', 'Já existe uma etiqueta com esse título.')

    const nova: Etiqueta = {
      ...dados,
      idEtiqueta: Math.max(0, ...etiquetas.map((e) => e.idEtiqueta)) + 1,
      dataCriacao: new Date().toISOString(),
    }
    etiquetas.push(nova)
    return nova
  }
}
