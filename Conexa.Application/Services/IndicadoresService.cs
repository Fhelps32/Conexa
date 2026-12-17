using Conexa.Application.DTOs;
using Conexa.Application.interfaces;
using Conexa.Domain;
using Conexa.Domain.Enum;
using Microsoft.EntityFrameworkCore;
using static Conexa.Application.Services.IndicadoresHelper;

namespace Conexa.Application.Services
{
    /// <summary>
    /// Gera os indicadores de acompanhamento de egressos.
    /// Para não contar a mesma pessoa duas vezes, os indicadores baseados em respostas
    /// consideram apenas a resposta mais recente de cada egresso dentro do filtro.
    /// </summary>
    public class IndicadoresService(IConexaDbContext db)
    {
        private record EgressoInfo(int IdPessoa, int IdCurso, string Curso, UnidadeEnum Unidade, SituacaoEnum Situacao, bool Contatado);

        private record RespostaInfo(
            int IdPessoa, int IdCurso, DateTime DataResposta,
            MotivoDesligamentoEnum MotivoPrincipal, List<MotivoDesligamentoEnum> MotivosSecundarios,
            int? NotaSatisfacaoGeral, int? NotaQualidadeEnsino, int? NotaCorpoDocente,
            int? NotaInfraestrutura, int? NotaAtendimento,
            bool? RecomendariaInstituicao, bool? PretendeRetornar, bool? TrabalhaNaArea);

        public async Task<ResumoGeralDto> ResumoGeralAsync(FiltroIndicadores filtro, CancellationToken ct = default)
        {
            var egressos = await CarregarEgressosAsync(filtro, ct);
            var respostas = await CarregarRespostasAsync(filtro, ct);

            var total = egressos.Count;
            var formados = egressos.Count(e => e.Situacao == SituacaoEnum.Formado);
            var evadidos = egressos.Count(e => EhEvasao(e.Situacao));

            var porSituacao = egressos
                .GroupBy(e => e.Situacao)
                .OrderByDescending(g => g.Count())
                .Select(g => new ContagemDto((int)g.Key, Descricao(g.Key), g.Count(), Percentual(g.Count(), total)))
                .ToList();

            return new ResumoGeralDto(
                total,
                egressos.Count(e => e.Contatado),
                respostas.Count,
                Percentual(respostas.Count, total),
                formados,
                evadidos,
                Percentual(evadidos, total),
                porSituacao,
                Media(respostas.Select(r => r.NotaSatisfacaoGeral)),
                PercentualVerdadeiro(respostas.Select(r => r.RecomendariaInstituicao)));
        }

        /// <summary>
        /// Distribuição dos motivos de desligamento.
        /// </summary>
        /// <param name="incluirSecundarios">Se verdadeiro, conta também os motivos secundários (o percentual passa a ser sobre o total de respondentes).</param>
        /// <param name="somenteEvasao">Se verdadeiro, ignora quem respondeu "Conclusão do curso".</param>
        public async Task<List<ContagemDto>> MotivosAsync(FiltroIndicadores filtro, bool incluirSecundarios, bool somenteEvasao, CancellationToken ct = default)
        {
            var respostas = await CarregarRespostasAsync(filtro, ct);
            return ContarMotivos(respostas, incluirSecundarios, somenteEvasao);
        }

        public async Task<List<IndicadorCursoDto>> PorCursoAsync(FiltroIndicadores filtro, CancellationToken ct = default)
        {
            var egressos = await CarregarEgressosAsync(filtro, ct);
            var respostasPorCurso = (await CarregarRespostasAsync(filtro, ct)).ToLookup(r => r.IdCurso);

            return egressos
                .GroupBy(e => new { e.IdCurso, e.Curso, e.Unidade })
                .Select(g =>
                {
                    var total = g.Count();
                    var evadidos = g.Count(e => EhEvasao(e.Situacao));
                    var respostas = respostasPorCurso[g.Key.IdCurso].ToList();
                    var motivoTop = respostas
                        .Where(r => r.MotivoPrincipal != MotivoDesligamentoEnum.ConclusaoDoCurso)
                        .GroupBy(r => r.MotivoPrincipal)
                        .OrderByDescending(m => m.Count())
                        .Select(m => Descricao(m.Key))
                        .FirstOrDefault();

                    return new IndicadorCursoDto(
                        g.Key.IdCurso, g.Key.Curso, Descricao(g.Key.Unidade),
                        total,
                        g.Count(e => e.Situacao == SituacaoEnum.Formado),
                        evadidos,
                        Percentual(evadidos, total),
                        respostas.Count,
                        Percentual(respostas.Count, total),
                        motivoTop,
                        Media(respostas.Select(r => r.NotaSatisfacaoGeral)));
                })
                .OrderByDescending(c => c.TaxaEvasao)
                .ThenBy(c => c.Curso)
                .ToList();
        }

        public async Task<List<MotivosPorCursoDto>> MotivosPorCursoAsync(FiltroIndicadores filtro, bool somenteEvasao, CancellationToken ct = default)
        {
            var respostas = await CarregarRespostasAsync(filtro, ct);
            var cursos = await db.Cursos.AsNoTracking().ToDictionaryAsync(c => c.IdCurso, c => c.Nome, ct);

            return respostas
                .GroupBy(r => r.IdCurso)
                .Select(g => new MotivosPorCursoDto(
                    g.Key,
                    cursos.GetValueOrDefault(g.Key, $"Curso {g.Key}"),
                    g.Count(),
                    ContarMotivos(g.ToList(), incluirSecundarios: false, somenteEvasao)))
                .OrderBy(c => c.Curso)
                .ToList();
        }

        public async Task<AvaliacaoDto> AvaliacaoAsync(FiltroIndicadores filtro, CancellationToken ct = default)
        {
            var r = await CarregarRespostasAsync(filtro, ct);
            return new AvaliacaoDto(
                r.Count,
                Media(r.Select(x => x.NotaSatisfacaoGeral)),
                Media(r.Select(x => x.NotaQualidadeEnsino)),
                Media(r.Select(x => x.NotaCorpoDocente)),
                Media(r.Select(x => x.NotaInfraestrutura)),
                Media(r.Select(x => x.NotaAtendimento)),
                PercentualVerdadeiro(r.Select(x => x.RecomendariaInstituicao)),
                PercentualVerdadeiro(r.Select(x => x.PretendeRetornar)),
                PercentualVerdadeiro(r.Select(x => x.TrabalhaNaArea)));
        }

        /// <summary>Respostas recebidas por mês, separando concluintes e evadidos (pelo motivo informado).</summary>
        public async Task<List<EvolucaoMensalDto>> EvolucaoMensalAsync(FiltroIndicadores filtro, CancellationToken ct = default)
        {
            var respostas = await CarregarRespostasAsync(filtro, ct);
            return respostas
                .GroupBy(r => new { r.DataResposta.Year, r.DataResposta.Month })
                .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
                .Select(g => new EvolucaoMensalDto(
                    g.Key.Year, g.Key.Month, g.Count(),
                    g.Count(r => r.MotivoPrincipal == MotivoDesligamentoEnum.ConclusaoDoCurso),
                    g.Count(r => r.MotivoPrincipal != MotivoDesligamentoEnum.ConclusaoDoCurso)))
                .ToList();
        }

        private static List<ContagemDto> ContarMotivos(List<RespostaInfo> respostas, bool incluirSecundarios, bool somenteEvasao)
        {
            if (somenteEvasao)
                respostas = respostas.Where(r => r.MotivoPrincipal != MotivoDesligamentoEnum.ConclusaoDoCurso).ToList();

            var motivos = respostas.SelectMany(r => incluirSecundarios
                ? r.MotivosSecundarios.Prepend(r.MotivoPrincipal)
                : [r.MotivoPrincipal]);

            var total = respostas.Count;
            return motivos
                .GroupBy(m => m)
                .Select(g => new ContagemDto((int)g.Key, Descricao(g.Key), g.Count(), Percentual(g.Count(), total)))
                .OrderByDescending(c => c.Quantidade)
                .ToList();
        }

        private IQueryable<Pessoa> FiltrarPessoas(FiltroIndicadores filtro)
        {
            var query = db.Pessoas.AsNoTracking();
            if (filtro.IdCurso.HasValue)
                query = query.Where(p => p.Turma.IdCurso == filtro.IdCurso);
            if (filtro.Unidade.HasValue)
                query = query.Where(p => p.Turma.Curso.Unidade == filtro.Unidade);
            if (filtro.Escolaridade.HasValue)
                query = query.Where(p => p.Turma.Curso.Escolaridade == filtro.Escolaridade);
            return query;
        }

        private Task<List<EgressoInfo>> CarregarEgressosAsync(FiltroIndicadores filtro, CancellationToken ct) =>
            FiltrarPessoas(filtro)
                .Select(p => new EgressoInfo(p.IdPessoa, p.Turma.IdCurso, p.Turma.Curso.Nome, p.Turma.Curso.Unidade, p.Situacao, p.Contatado))
                .ToListAsync(ct);

        private async Task<List<RespostaInfo>> CarregarRespostasAsync(FiltroIndicadores filtro, CancellationToken ct)
        {
            var idsPessoas = FiltrarPessoas(filtro).Select(p => p.IdPessoa);
            var query = db.Respostas.AsNoTracking().Where(r => idsPessoas.Contains(r.IdPessoa));

            if (filtro.IdForms.HasValue)
                query = query.Where(r => r.IdForms == filtro.IdForms);
            if (filtro.RespondidoDe.HasValue)
                query = query.Where(r => r.DataResposta >= filtro.RespondidoDe);
            if (filtro.RespondidoAte.HasValue)
                query = query.Where(r => r.DataResposta <= filtro.RespondidoAte);

            var todas = await query
                .Select(r => new RespostaInfo(
                    r.IdPessoa, r.Pessoa.Turma.IdCurso, r.DataResposta,
                    r.MotivoPrincipal, r.MotivosSecundarios.Select(m => m.Motivo).ToList(),
                    r.NotaSatisfacaoGeral, r.NotaQualidadeEnsino, r.NotaCorpoDocente,
                    r.NotaInfraestrutura, r.NotaAtendimento,
                    r.RecomendariaInstituicao, r.PretendeRetornar, r.TrabalhaNaArea))
                .ToListAsync(ct);

            // Resposta mais recente de cada egresso
            return todas
                .GroupBy(r => r.IdPessoa)
                .Select(g => g.OrderByDescending(r => r.DataResposta).First())
                .ToList();
        }
    }
}
