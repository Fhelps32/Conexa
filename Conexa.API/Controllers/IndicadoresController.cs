using Conexa.Application.DTOs;
using Conexa.Application.Services;
using Conexa.Domain.Enum;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Controllers
{
    /// <summary>
    /// Indicadores para relatórios e gráficos. Todos aceitam os filtros
    /// idCurso, unidade, escolaridade, idForms, respondidoDe e respondidoAte.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class IndicadoresController(IndicadoresService indicadores) : ControllerBase
    {
        /// <summary>Totais, taxa de resposta, taxa de evasão e distribuição por situação acadêmica.</summary>
        [HttpGet("resumo")]
        public Task<ResumoGeralDto> Resumo([FromQuery] FiltroIndicadores filtro, CancellationToken ct) =>
            indicadores.ResumoGeralAsync(filtro, ct);

        /// <summary>Ranking dos motivos de desligamento informados pelos egressos.</summary>
        [HttpGet("motivos")]
        public Task<List<ContagemDto>> Motivos(
            [FromQuery] FiltroIndicadores filtro,
            [FromQuery] bool incluirSecundarios = false,
            [FromQuery] bool somenteEvasao = false,
            CancellationToken ct = default) =>
            indicadores.MotivosAsync(filtro, incluirSecundarios, somenteEvasao, ct);

        /// <summary>Indicadores por curso, ordenados pela maior taxa de evasão.</summary>
        [HttpGet("cursos")]
        public Task<List<IndicadorCursoDto>> PorCurso([FromQuery] FiltroIndicadores filtro, CancellationToken ct) =>
            indicadores.PorCursoAsync(filtro, ct);

        /// <summary>Distribuição dos motivos dentro de cada curso.</summary>
        [HttpGet("cursos/motivos")]
        public Task<List<MotivosPorCursoDto>> MotivosPorCurso(
            [FromQuery] FiltroIndicadores filtro, [FromQuery] bool somenteEvasao = false, CancellationToken ct = default) =>
            indicadores.MotivosPorCursoAsync(filtro, somenteEvasao, ct);

        /// <summary>Médias das avaliações (1 a 5) e percentuais de recomendação/retorno.</summary>
        [HttpGet("avaliacao")]
        public Task<AvaliacaoDto> Avaliacao([FromQuery] FiltroIndicadores filtro, CancellationToken ct) =>
            indicadores.AvaliacaoAsync(filtro, ct);

        [HttpGet("evolucao")]
        public Task<List<EvolucaoMensalDto>> Evolucao([FromQuery] FiltroIndicadores filtro, CancellationToken ct) =>
            indicadores.EvolucaoMensalAsync(filtro, ct);

        /// <summary>Lista de motivos disponíveis (para montar as opções do formulário).</summary>
        [HttpGet("motivos/opcoes")]
        public IEnumerable<ContagemDto> OpcoesMotivos() =>
            System.Enum.GetValues<MotivoDesligamentoEnum>()
                .Select(m => new ContagemDto((int)m, IndicadoresHelper.Descricao(m), 0, 0));
    }
}
