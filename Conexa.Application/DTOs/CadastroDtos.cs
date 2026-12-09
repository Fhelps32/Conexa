using Conexa.Domain.Enum;

namespace Conexa.Application.DTOs
{
    public record CursoDto(int IdCurso, string Nome, EscolaridadeEnum Escolaridade, UnidadeEnum Unidade, TurnoEnum Turno);

    public record CriarCursoDto(string Nome, EscolaridadeEnum Escolaridade, UnidadeEnum Unidade, TurnoEnum Turno);

    public record TurmaDto(int IdTurma, int IdCurso, string Curso, int Periodo, string Perletivo, int TotalEgressos);

    public record CriarTurmaDto(int IdCurso, int Periodo, string Perletivo);

    public record EgressoDto(
        int IdPessoa, string Nome, string Matricula, string Email, string Telefone, int Idade,
        int IdTurma, string Curso, SituacaoEnum Situacao, SexoEnum Sexo, CorEnum Cor,
        NecessidadeEspecialEnum NecessidadeEspecial,
        bool Contatado, DateTime? DataContatado, bool FormsRespondido, DateTime? DataRespondido);

    public record CriarEgressoDto(
        int IdTurma, string Nome, string Matricula, string Email, string Telefone, int Idade,
        SituacaoEnum Situacao, SexoEnum Sexo, CorEnum Cor,
        NecessidadeEspecialEnum NecessidadeEspecial = NecessidadeEspecialEnum.Nenhuma);

    public record ResultadoImportacaoDto(int Importados, List<string> Erros);
}
