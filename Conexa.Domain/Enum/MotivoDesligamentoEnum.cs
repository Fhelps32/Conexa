namespace Conexa.Domain.Enum
{
    /// <summary>
    /// Motivo informado pelo próprio egresso para o encerramento do vínculo com a instituição.
    /// </summary>
    public enum MotivoDesligamentoEnum
    {
        ConclusaoDoCurso = 1,
        NaoSeIdentificouComOCurso = 2,
        InsatisfacaoComExperienciaAcademica = 3,
        DificuldadeFinanceira = 4,
        TransferenciaParaOutraInstituicao = 5,
        MotivosPessoais = 6,
        MotivosProfissionais = 7,
        DificuldadesAcademicas = 8,
        MudancaDeCarreira = 9,
        ProblemasDeSaude = 10,
        MudancaDeCidade = 11,
        IncompatibilidadeDeHorario = 12,
        Outros = 99
    }
}
