import {
  Escolaridade,
  Situacao,
  Turno,
  Unidade,
  type Curso,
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
    .replace(/[\u0300-\u036f]/g, '') // tira os acentos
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