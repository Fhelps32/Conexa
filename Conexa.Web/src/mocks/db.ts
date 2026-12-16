import {
  Escolaridade,
  Situacao,
  StatusFormulario,
  TipoEtiqueta,
  TipoPergunta,
  Turno,
  Unidade,
  type Curso,
  type Etiqueta,
  type FormularioResumo,
  type PerguntaResumo,
  type Pessoa,
  type Turma,
} from '@/domain'

export const cursos: Curso[] = [
  { idCurso: 1, nome: 'Direito', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Noturno },
  { idCurso: 2, nome: 'Administração', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Noturno },
  { idCurso: 3, nome: 'Enfermagem', escolaridade: Escolaridade.Graduacao, unidade: Unidade.BarraDoPirai, turno: Turno.Integral },
  { idCurso: 4, nome: 'Engenharia Civil', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Matutino },
]

export const turmas: Turma[] = [
  { idTurma: 1, idCurso: 1, periodo: 10, periodoLetivo: '2025.2' },
  { idTurma: 2, idCurso: 1, periodo: 10, periodoLetivo: '2026.1' },
  { idTurma: 3, idCurso: 2, periodo: 8, periodoLetivo: '2025.2' },
  { idTurma: 4, idCurso: 3, periodo: 8, periodoLetivo: '2026.1' },
  { idTurma: 5, idCurso: 4, periodo: 10, periodoLetivo: '2025.2' },
]

const nomes = [
  'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Rocha', 'Elisa Martins',
  'Felipe Araújo', 'Gabriela Costa', 'Henrique Alves', 'Isabela Ferreira', 'João Pereira',
  'Karen Ribeiro', 'Lucas Carvalho', 'Mariana Gomes', 'Nicolas Barbosa', 'Olívia Teixeira',
  'Pedro Cardoso', 'Quésia Moreira', 'Rafael Dias', 'Sabrina Nunes', 'Tiago Castro',
  'Úrsula Pinto', 'Vinícius Lopes', 'Wesley Freitas', 'Yasmin Correia', 'Zeca Monteiro',
]

const situacoes = Object.values(Situacao)

export const pessoas: Pessoa[] = nomes.map((nome, i) => {
  const usuario = nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(' ', '.')

  return {
    idPessoa: i + 1,
    idTurma: turmas[i % turmas.length].idTurma,
    nome,
    matricula: `2020${String(i + 1).padStart(4, '0')}`,
    email: `${usuario}@exemplo.com`,
    telefone: `(24) 99999-${1000 + i}`,
    situacao: situacoes[i % situacoes.length],
  }
})
export const perguntas: PerguntaResumo[] = [
  { idPergunta: 1, texto: 'Você está trabalhando atualmente?', tipo: TipoPergunta.SimNao },
  { idPergunta: 2, texto: 'Sua área de atuação tem relação com o curso?', tipo: TipoPergunta.SimNao },
  { idPergunta: 3, texto: 'Qual é a sua faixa salarial atual?', tipo: TipoPergunta.EscolhaUnica },
  { idPergunta: 4, texto: 'Como você avalia a formação recebida na UGB?', tipo: TipoPergunta.Nota },
  { idPergunta: 5, texto: 'Você fez ou faz pós-graduação?', tipo: TipoPergunta.SimNao },
  { idPergunta: 6, texto: 'Qual foi o principal motivo de ter deixado o curso?', tipo: TipoPergunta.EscolhaUnica },
  { idPergunta: 7, texto: 'Voltaria a estudar na UGB?', tipo: TipoPergunta.SimNao },
  { idPergunta: 8, texto: 'Quais competências o curso ajudou a desenvolver?', tipo: TipoPergunta.MultiplaEscolha },
  { idPergunta: 9, texto: 'Deixe um comentário ou sugestão', tipo: TipoPergunta.TextoLivre },
  { idPergunta: 10, texto: 'Você abriu o próprio negócio?', tipo: TipoPergunta.SimNao },
]

export const formularios: FormularioResumo[] = [
  { idFormulario: 1, titulo: 'Empregabilidade dos formados 2025', status: StatusFormulario.Publicado, quantidadePerguntas: 4 },
  { idFormulario: 2, titulo: 'Motivos de evasão', status: StatusFormulario.Publicado, quantidadePerguntas: 3 },
  { idFormulario: 3, titulo: 'Avaliação da formação', status: StatusFormulario.Rascunho, quantidadePerguntas: 3 },
  { idFormulario: 4, titulo: 'Empreendedorismo entre egressos', status: StatusFormulario.Arquivado, quantidadePerguntas: 3 },
]

export const etiquetas: Etiqueta[] = [
  {
    idEtiqueta: 1,
    titulo: 'Empregabilidade',
    tipo: TipoEtiqueta.Generica,
    cor: 6,
    idsCursos: [],
    idsFormularios: [1],
    idsPerguntas: [1, 2, 3],
    periodosLetivos: [],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-03T10:00:00Z',
  },
  {
    idEtiqueta: 2,
    titulo: 'Evasão',
    tipo: TipoEtiqueta.Generica,
    cor: 1,
    idsCursos: [],
    idsFormularios: [2],
    idsPerguntas: [6, 7],
    periodosLetivos: [],
    situacoes: [Situacao.Trancado, Situacao.NaoRenovado, Situacao.Desistente],
    dataCriacao: '2026-11-10T14:30:00Z',
  },
  {
    idEtiqueta: 3,
    titulo: 'Formados em Direito 2025',
    tipo: TipoEtiqueta.Especifica,
    cor: 7,
    idsCursos: [1],
    descricao: 'Primeira turma de Direito formada depois da mudança de grade.',
    idsFormularios: [1, 3],
    idsPerguntas: [2, 4],
    periodosLetivos: ['2025.2'],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-18T09:15:00Z',
  },
  {
    idEtiqueta: 4,
    titulo: 'Saúde',
    tipo: TipoEtiqueta.Generica,
    cor: 4,
    idsCursos: [3],
    idsFormularios: [],
    idsPerguntas: [4, 8],
    periodosLetivos: [],
    situacoes: [Situacao.Formado, Situacao.Transferido],
    dataCriacao: '2026-11-21T16:40:00Z',
  },
  {
    idEtiqueta: 5,
    titulo: 'Empreendedores',
    tipo: TipoEtiqueta.Especifica,
    cor: 3,
    idsCursos: [2, 4],
    descricao: 'Egressos de Administração e Engenharia que abriram negócio.',
    idsFormularios: [4],
    idsPerguntas: [10],
    periodosLetivos: [],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-25T11:00:00Z',
  },
  {
    idEtiqueta: 6,
    titulo: 'Retorno à UGB',
    tipo: TipoEtiqueta.Generica,
    cor: 8,
    idsCursos: [],
    idsFormularios: [],
    idsPerguntas: [],
    periodosLetivos: ['2026.1'],
    situacoes: [Situacao.Trancado, Situacao.NaoRenovado],
    dataCriacao: '2026-12-02T08:30:00Z',
  },
]

export const disparoEtiquetas: { idDisparo: number; idEtiqueta: number }[] = [
  { idDisparo: 1, idEtiqueta: 1 },
  { idDisparo: 2, idEtiqueta: 1 },
  { idDisparo: 2, idEtiqueta: 3 },
  { idDisparo: 3, idEtiqueta: 2 },
]
