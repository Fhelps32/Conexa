using Conexa.Domain.Enum;

namespace Conexa.Application.DTOs
{
    public record CriarFormsDto(
        string Titulo,
        string? Descricao,
        string? Link,
        int? IdCurso,
        DateTime? DataEncerramento);

    public record FormsDto(
        int IdForms,
        string Titulo,
        string? Descricao,
        string? Link,
        int? IdCurso,
        string? NomeCurso,
        DateTime DataCriacao,
        DateTime? DataEncerramento,
        bool Ativo,
        int TotalRespostas);

    /// <summary>
    /// Resposta recebida do formulário. O egresso é identificado pela matrícula
    /// ou, na falta dela, pelo e-mail cadastrado.
    /// </summary>
    public record RegistrarRespostaDto(
        string? Matricula,
        string? Email,
        MotivoDesligamentoEnum MotivoPrincipal,
        List<MotivoDesligamentoEnum>? MotivosSecundarios,
        string? DetalheMotivo,
        int? NotaSatisfacaoGeral,
        int? NotaQualidadeEnsino,
        int? NotaCorpoDocente,
        int? NotaInfraestrutura,
        int? NotaAtendimento,
        bool? RecomendariaInstituicao,
        bool? PretendeRetornar,
        bool? TrabalhaNaArea,
        string? Sugestoes,
        DateTime? DataResposta);

    public record RespostaDto(
        int IdResposta,
        int IdForms,
        int IdPessoa,
        string NomeEgresso,
        string Matricula,
        string Curso,
        DateTime DataResposta,
        MotivoDesligamentoEnum MotivoPrincipal,
        List<MotivoDesligamentoEnum> MotivosSecundarios,
        string? DetalheMotivo,
        int? NotaSatisfacaoGeral,
        bool? RecomendariaInstituicao,
        string? Sugestoes);
}

namespace Conexa.Application.DTOs
{
    public record EgressoPendenteDto(
        int IdPessoa,
        string Nome,
        string Matricula,
        string Email,
        string Telefone,
        string Curso,
        SituacaoEnum Situacao,
        bool Contatado,
        DateTime? DataContatado);
}
