using Conexa.Domain.Enum;

namespace Conexa.Application.DTOs
{
    /// <summary>Filtros comuns a todos os indicadores.</summary>
    public class FiltroIndicadores
    {
        public int? IdCurso { get; set; }
        public UnidadeEnum? Unidade { get; set; }
        public EscolaridadeEnum? Escolaridade { get; set; }
        public int? IdForms { get; set; }
        public DateTime? RespondidoDe { get; set; }
        public DateTime? RespondidoAte { get; set; }
    }

    public record ResumoGeralDto(
        int TotalEgressos,
        int TotalContatados,
        int TotalRespostas,
        decimal TaxaResposta,
        int TotalFormados,
        int TotalEvadidos,
        decimal TaxaEvasao,
        IReadOnlyList<ContagemDto> PorSituacao,
        decimal? MediaSatisfacaoGeral,
        decimal? PercentualRecomendaria);

    /// <summary>Item genérico de contagem para gráficos (pizza, barras).</summary>
    public record ContagemDto(int Codigo, string Descricao, int Quantidade, decimal Percentual);

    public record IndicadorCursoDto(
        int IdCurso,
        string Curso,
        string Unidade,
        int TotalEgressos,
        int Formados,
        int Evadidos,
        decimal TaxaEvasao,
        int Respostas,
        decimal TaxaResposta,
        string? MotivoMaisRecorrente,
        decimal? MediaSatisfacaoGeral);

    public record MotivosPorCursoDto(
        int IdCurso,
        string Curso,
        int TotalRespostas,
        IReadOnlyList<ContagemDto> Motivos);

    public record AvaliacaoDto(
        int TotalAvaliacoes,
        decimal? SatisfacaoGeral,
        decimal? QualidadeEnsino,
        decimal? CorpoDocente,
        decimal? Infraestrutura,
        decimal? Atendimento,
        decimal? PercentualRecomendaria,
        decimal? PercentualPretendeRetornar,
        decimal? PercentualTrabalhaNaArea);

    public record EvolucaoMensalDto(int Ano, int Mes, int Respostas, int Formados, int Evadidos);
}
