type ValorDe<T> = T[keyof T]

export const Escolaridade = { ColegioDeAplicacao: 1, Graduacao: 2, PosGraduacao: 3 } as const
export type Escolaridade = ValorDe<typeof Escolaridade>

export const Unidade = { VoltaRedonda: 1, BarraDoPirai: 2 } as const
export type Unidade = ValorDe<typeof Unidade>

export const Turno = { Matutino: 1, Integral: 2, Noturno: 3 } as const
export type Turno = ValorDe<typeof Turno>

export const Situacao = { Formado: 1, Transferido: 2, Trancado: 3, NaoRenovado: 4, Desistente: 5 } as const
export type Situacao = ValorDe<typeof Situacao>

export const Sexo = { Feminino: 1, Masculino: 2 } as const
export type Sexo = ValorDe<typeof Sexo>

export const MotivoDesligamento = {
  ConclusaoDoCurso: 1,
  NaoSeIdentificouComOCurso: 2,
  InsatisfacaoComExperienciaAcademica: 3,
  DificuldadeFinanceira: 4,
  TransferenciaParaOutraInstituicao: 5,
  MotivosPessoais: 6,
  MotivosProfissionais: 7,
  DificuldadesAcademicas: 8,
  MudancaDeCarreira: 9,
  ProblemasDeSaude: 10,
  MudancaDeCidade: 11,
  IncompatibilidadeDeHorario: 12,
  Outros: 99,
} as const
export type MotivoDesligamento = ValorDe<typeof MotivoDesligamento>

export const TipoPergunta = { EscolhaUnica: 1, MultiplaEscolha: 2, Nota: 3, SimNao: 4, TextoLivre: 5 } as const
export type TipoPergunta = ValorDe<typeof TipoPergunta>

export const StatusFormulario = { Rascunho: 1, Publicado: 2, Arquivado: 3 } as const
export type StatusFormulario = ValorDe<typeof StatusFormulario>

export const StatusEnvio = { Pendente: 1, Enviado: 2, Falhou: 3, Respondido: 4 } as const
export type StatusEnvio = ValorDe<typeof StatusEnvio>

export const rotuloSituacao: Record<Situacao, string> = {
  1: 'Formado',
  2: 'Transferido',
  3: 'Trancado',
  4: 'Não renovado',
  5: 'Desistente',
}

export const rotuloTipoPergunta: Record<TipoPergunta, string> = {
  1: 'Escolha única',
  2: 'Múltipla escolha',
  3: 'Nota',
  4: 'Sim ou não',
  5: 'Texto livre',
}

export const TipoEtiqueta = { Generica: 1, Especifica: 2 } as const
export type TipoEtiqueta = ValorDe<typeof TipoEtiqueta>

export const rotuloTipoEtiqueta: Record<TipoEtiqueta, string> = {
  1: 'Genérica',
  2: 'Específica',
}

export const rotuloStatusFormulario: Record<StatusFormulario, string> = {
  1: 'Rascunho',
  2: 'Publicado',
  3: 'Arquivado',
}

export const rotuloUnidade: Record<Unidade, string> = {
  1: 'Volta Redonda',
  2: 'Barra do Piraí',
}

export const rotuloTurno: Record<Turno, string> = {
  1: 'Matutino',
  2: 'Integral',
  3: 'Noturno',
}

export const rotuloEscolaridade: Record<Escolaridade, string> = {
  1: 'Colégio de Aplicação',
  2: 'Graduação',
  3: 'Pós-graduação',
}

export const rotuloStatusEnvio: Record<StatusEnvio, string> = {
  1: 'Na fila',
  2: 'Enviado',
  3: 'Falhou',
  4: 'Respondido',
}
