using Conexa.Application.DTOs;
using Conexa.Application.interfaces;
using Conexa.Domain;
using Conexa.Domain.Enum;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Application.Services
{
    public class FormsService(IConexaDbContext db)
    {
        public async Task<List<FormsDto>> ListarAsync(bool? somenteAtivos, CancellationToken ct = default)
        {
            var query = db.Forms.AsNoTracking();
            if (somenteAtivos == true)
                query = query.Where(f => f.Ativo);

            return await query
                .OrderByDescending(f => f.DataCriacao)
                .Select(f => new FormsDto(
                    f.IdForms, f.Titulo, f.Descricao, f.Link, f.IdCurso,
                    f.Curso != null ? f.Curso.Nome : null,
                    f.DataCriacao, f.DataEncerramento, f.Ativo, f.Respostas.Count))
                .ToListAsync(ct);
        }

        public async Task<FormsDto> ObterAsync(int idForms, CancellationToken ct = default)
        {
            return await db.Forms.AsNoTracking()
                .Where(f => f.IdForms == idForms)
                .Select(f => new FormsDto(
                    f.IdForms, f.Titulo, f.Descricao, f.Link, f.IdCurso,
                    f.Curso != null ? f.Curso.Nome : null,
                    f.DataCriacao, f.DataEncerramento, f.Ativo, f.Respostas.Count))
                .FirstOrDefaultAsync(ct)
                ?? throw new NaoEncontradoException($"Formulário {idForms} não encontrado.");
        }

        public async Task<FormsDto> CriarAsync(CriarFormsDto dto, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(dto.Titulo))
                throw new RegraNegocioException("O título do formulário é obrigatório.");

            if (dto.IdCurso.HasValue && !await db.Cursos.AnyAsync(c => c.IdCurso == dto.IdCurso, ct))
                throw new NaoEncontradoException($"Curso {dto.IdCurso} não encontrado.");

            var forms = new Forms
            {
                Titulo = dto.Titulo.Trim(),
                Descricao = dto.Descricao,
                Link = dto.Link,
                IdCurso = dto.IdCurso,
                DataEncerramento = dto.DataEncerramento
            };

            db.Forms.Add(forms);
            await db.SaveChangesAsync(ct);
            return await ObterAsync(forms.IdForms, ct);
        }

        public async Task EncerrarAsync(int idForms, CancellationToken ct = default)
        {
            var forms = await db.Forms.FirstOrDefaultAsync(f => f.IdForms == idForms, ct)
                ?? throw new NaoEncontradoException($"Formulário {idForms} não encontrado.");

            forms.Ativo = false;
            forms.DataEncerramento ??= DateTime.UtcNow;
            await db.SaveChangesAsync(ct);
        }

        /// <summary>
        /// Lista os egressos que devem receber o formulário (do curso do formulário, ou todos)
        /// e que ainda não responderam a ele.
        /// </summary>
        public async Task<List<EgressoPendenteDto>> ListarPendentesAsync(int idForms, CancellationToken ct = default)
        {
            var forms = await db.Forms.AsNoTracking().FirstOrDefaultAsync(f => f.IdForms == idForms, ct)
                ?? throw new NaoEncontradoException($"Formulário {idForms} não encontrado.");

            var query = db.Pessoas.AsNoTracking()
                .Where(p => !p.Respostas.Any(r => r.IdForms == idForms));

            if (forms.IdCurso.HasValue)
                query = query.Where(p => p.Turma.IdCurso == forms.IdCurso);

            return await query
                .OrderBy(p => p.Nome)
                .Select(p => new EgressoPendenteDto(
                    p.IdPessoa, p.Nome, p.Matricula, p.Email, p.Telefone,
                    p.Turma.Curso.Nome, p.Situacao, p.Contatado, p.DataContatado))
                .ToListAsync(ct);
        }

        /// <summary>Marca os egressos informados como contatados (formulário enviado).</summary>
        public async Task<int> MarcarContatadosAsync(IEnumerable<int> idsPessoa, CancellationToken ct = default)
        {
            var ids = idsPessoa.Distinct().ToList();
            var pessoas = await db.Pessoas.Where(p => ids.Contains(p.IdPessoa)).ToListAsync(ct);
            var agora = DateTime.UtcNow;
            foreach (var p in pessoas)
            {
                p.Contatado = true;
                p.DataContatado = agora;
            }
            await db.SaveChangesAsync(ct);
            return pessoas.Count;
        }

        public async Task<RespostaDto> RegistrarRespostaAsync(int idForms, RegistrarRespostaDto dto, CancellationToken ct = default)
        {
            var forms = await db.Forms.FirstOrDefaultAsync(f => f.IdForms == idForms, ct)
                ?? throw new NaoEncontradoException($"Formulário {idForms} não encontrado.");

            if (!forms.Ativo)
                throw new RegraNegocioException("Este formulário está encerrado e não aceita novas respostas.");

            var pessoa = await LocalizarEgressoAsync(dto.Matricula, dto.Email, ct);

            if (forms.IdCurso.HasValue && pessoa.Turma.IdCurso != forms.IdCurso)
                throw new RegraNegocioException("O egresso não pertence ao curso deste formulário.");

            if (await db.Respostas.AnyAsync(r => r.IdForms == idForms && r.IdPessoa == pessoa.IdPessoa, ct))
                throw new RegraNegocioException("Este egresso já respondeu a este formulário.");

            ValidarResposta(dto);

            var resposta = new RespostaForms
            {
                IdForms = idForms,
                IdPessoa = pessoa.IdPessoa,
                DataResposta = dto.DataResposta ?? DateTime.UtcNow,
                MotivoPrincipal = dto.MotivoPrincipal,
                DetalheMotivo = dto.DetalheMotivo,
                NotaSatisfacaoGeral = dto.NotaSatisfacaoGeral,
                NotaQualidadeEnsino = dto.NotaQualidadeEnsino,
                NotaCorpoDocente = dto.NotaCorpoDocente,
                NotaInfraestrutura = dto.NotaInfraestrutura,
                NotaAtendimento = dto.NotaAtendimento,
                RecomendariaInstituicao = dto.RecomendariaInstituicao,
                PretendeRetornar = dto.PretendeRetornar,
                TrabalhaNaArea = dto.TrabalhaNaArea,
                Sugestoes = dto.Sugestoes,
                MotivosSecundarios = (dto.MotivosSecundarios ?? [])
                    .Where(m => m != dto.MotivoPrincipal)
                    .Distinct()
                    .Select(m => new RespostaMotivoSecundario { Motivo = m })
                    .ToList()
            };

            pessoa.FormsRespondido = true;
            pessoa.DataRespondido = resposta.DataResposta;
            if (!pessoa.Contatado)
            {
                pessoa.Contatado = true;
                pessoa.DataContatado ??= resposta.DataResposta;
            }

            db.Respostas.Add(resposta);
            await db.SaveChangesAsync(ct);

            return Mapear(resposta, pessoa);
        }

        public async Task<List<RespostaDto>> ListarRespostasAsync(int idForms, MotivoDesligamentoEnum? motivo, CancellationToken ct = default)
        {
            var query = db.Respostas.AsNoTracking()
                .Include(r => r.MotivosSecundarios)
                .Include(r => r.Pessoa).ThenInclude(p => p.Turma).ThenInclude(t => t.Curso)
                .Where(r => r.IdForms == idForms);

            if (motivo.HasValue)
                query = query.Where(r => r.MotivoPrincipal == motivo);

            var respostas = await query.OrderByDescending(r => r.DataResposta).ToListAsync(ct);
            return respostas.Select(r => Mapear(r, r.Pessoa)).ToList();
        }

        private async Task<Pessoa> LocalizarEgressoAsync(string? matricula, string? email, CancellationToken ct)
        {
            var query = db.Pessoas.Include(p => p.Turma).ThenInclude(t => t.Curso);
            Pessoa? pessoa = null;

            if (!string.IsNullOrWhiteSpace(matricula))
                pessoa = await query.FirstOrDefaultAsync(p => p.Matricula == matricula.Trim(), ct);

            if (pessoa is null && !string.IsNullOrWhiteSpace(email))
            {
                var emailNormalizado = email.Trim().ToLower();
                pessoa = await query.FirstOrDefaultAsync(p => p.Email.ToLower() == emailNormalizado, ct);
            }

            if (pessoa is null && string.IsNullOrWhiteSpace(matricula) && string.IsNullOrWhiteSpace(email))
                throw new RegraNegocioException("Informe a matrícula ou o e-mail do egresso.");

            return pessoa ?? throw new NaoEncontradoException("Egresso não encontrado para a matrícula/e-mail informados.");
        }

        private static void ValidarResposta(RegistrarRespostaDto dto)
        {
            if (!System.Enum.IsDefined(dto.MotivoPrincipal))
                throw new RegraNegocioException("Motivo principal inválido.");

            if (dto.MotivosSecundarios?.Any(m => !System.Enum.IsDefined(m)) == true)
                throw new RegraNegocioException("Motivo secundário inválido.");

            if (dto.MotivoPrincipal == MotivoDesligamentoEnum.Outros && string.IsNullOrWhiteSpace(dto.DetalheMotivo))
                throw new RegraNegocioException("Descreva o motivo quando a opção for \"Outros\".");

            int?[] notas = [dto.NotaSatisfacaoGeral, dto.NotaQualidadeEnsino, dto.NotaCorpoDocente, dto.NotaInfraestrutura, dto.NotaAtendimento];
            if (notas.Any(n => n is < 1 or > 5))
                throw new RegraNegocioException("As notas devem estar entre 1 e 5.");
        }

        private static RespostaDto Mapear(RespostaForms r, Pessoa p) => new(
            r.IdResposta, r.IdForms, p.IdPessoa, p.Nome, p.Matricula, p.Turma.Curso.Nome,
            r.DataResposta, r.MotivoPrincipal,
            r.MotivosSecundarios.Select(m => m.Motivo).ToList(),
            r.DetalheMotivo, r.NotaSatisfacaoGeral, r.RecomendariaInstituicao, r.Sugestoes);
    }
}
