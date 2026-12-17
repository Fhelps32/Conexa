using Conexa.Application.DTOs;
using Conexa.Application.interfaces;
using Conexa.Domain;
using Conexa.Domain.Enum;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Application.Services
{
    /// <summary>Cadastro dos dados acadêmicos: cursos, turmas e egressos.</summary>
    public class CadastroService(IConexaDbContext db)
    {
        public Task<List<CursoDto>> ListarCursosAsync(CancellationToken ct = default) =>
            db.Cursos.AsNoTracking()
                .OrderBy(c => c.Nome)
                .Select(c => new CursoDto(c.IdCurso, c.Nome, c.Escolaridade, c.Unidade, c.Turno))
                .ToListAsync(ct);

        public async Task<CursoDto> CriarCursoAsync(CriarCursoDto dto, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(dto.Nome))
                throw new RegraNegocioException("O nome do curso é obrigatório.");

            var curso = new Curso { Nome = dto.Nome.Trim(), Escolaridade = dto.Escolaridade, Unidade = dto.Unidade, Turno = dto.Turno };
            db.Cursos.Add(curso);
            await db.SaveChangesAsync(ct);
            return new CursoDto(curso.IdCurso, curso.Nome, curso.Escolaridade, curso.Unidade, curso.Turno);
        }

        public Task<List<TurmaDto>> ListarTurmasAsync(int? idCurso, CancellationToken ct = default)
        {
            var query = db.Turmas.AsNoTracking();
            if (idCurso.HasValue)
                query = query.Where(t => t.IdCurso == idCurso);

            return query
                .OrderBy(t => t.Curso.Nome).ThenBy(t => t.Perletivo)
                .Select(t => new TurmaDto(t.IdTurma, t.IdCurso, t.Curso.Nome, t.Periodo, t.Perletivo, t.Egressos.Count))
                .ToListAsync(ct);
        }

        public async Task<TurmaDto> CriarTurmaAsync(CriarTurmaDto dto, CancellationToken ct = default)
        {
            var curso = await db.Cursos.FirstOrDefaultAsync(c => c.IdCurso == dto.IdCurso, ct)
                ?? throw new NaoEncontradoException($"Curso {dto.IdCurso} não encontrado.");

            var turma = new Turma { IdCurso = dto.IdCurso, Periodo = dto.Periodo, Perletivo = dto.Perletivo.Trim() };
            db.Turmas.Add(turma);
            await db.SaveChangesAsync(ct);
            return new TurmaDto(turma.IdTurma, turma.IdCurso, curso.Nome, turma.Periodo, turma.Perletivo, 0);
        }

        public Task<List<EgressoDto>> ListarEgressosAsync(int? idCurso, SituacaoEnum? situacao, bool? respondeu, CancellationToken ct = default)
        {
            var query = db.Pessoas.AsNoTracking();
            if (idCurso.HasValue)
                query = query.Where(p => p.Turma.IdCurso == idCurso);
            if (situacao.HasValue)
                query = query.Where(p => p.Situacao == situacao);
            if (respondeu.HasValue)
                query = query.Where(p => p.FormsRespondido == respondeu);

            return query
                .OrderBy(p => p.Nome)
                .Select(p => new EgressoDto(
                    p.IdPessoa, p.Nome, p.Matricula, p.Email, p.Telefone, p.Idade,
                    p.IdTurma, p.Turma.Curso.Nome, p.Situacao, p.Sexo, p.Cor, p.NecessidadeEspecial,
                    p.Contatado, p.DataContatado, p.FormsRespondido, p.DataRespondido))
                .ToListAsync(ct);
        }

        /// <summary>
        /// Importa egressos em lote (ex.: exportação do sistema acadêmico).
        /// Matrículas já existentes são atualizadas; linhas inválidas são relatadas e ignoradas.
        /// </summary>
        public async Task<ResultadoImportacaoDto> ImportarEgressosAsync(IEnumerable<CriarEgressoDto> egressos, CancellationToken ct = default)
        {
            var lista = egressos.ToList();
            var erros = new List<string>();
            var turmas = (await db.Turmas.Select(t => t.IdTurma).ToListAsync(ct)).ToHashSet();
            var matriculas = lista.Select(e => e.Matricula.Trim()).ToList();
            var existentes = await db.Pessoas.Where(p => matriculas.Contains(p.Matricula)).ToDictionaryAsync(p => p.Matricula, ct);
            var importados = 0;

            for (var i = 0; i < lista.Count; i++)
            {
                var e = lista[i];
                var linha = $"Linha {i + 1} ({e.Matricula})";

                if (string.IsNullOrWhiteSpace(e.Matricula) || string.IsNullOrWhiteSpace(e.Nome))
                {
                    erros.Add($"{linha}: nome e matrícula são obrigatórios.");
                    continue;
                }
                if (!turmas.Contains(e.IdTurma))
                {
                    erros.Add($"{linha}: turma {e.IdTurma} não encontrada.");
                    continue;
                }

                var matricula = e.Matricula.Trim();
                if (!existentes.TryGetValue(matricula, out var pessoa))
                {
                    pessoa = new Pessoa { Matricula = matricula };
                    db.Pessoas.Add(pessoa);
                    existentes[matricula] = pessoa;
                }

                pessoa.IdTurma = e.IdTurma;
                pessoa.Nome = e.Nome.Trim();
                pessoa.Email = e.Email?.Trim() ?? string.Empty;
                pessoa.Telefone = e.Telefone?.Trim() ?? string.Empty;
                pessoa.Idade = e.Idade;
                pessoa.Situacao = e.Situacao;
                pessoa.Sexo = e.Sexo;
                pessoa.Cor = e.Cor;
                pessoa.NecessidadeEspecial = e.NecessidadeEspecial;
                importados++;
            }

            await db.SaveChangesAsync(ct);
            return new ResultadoImportacaoDto(importados, erros);
        }
    }
}
