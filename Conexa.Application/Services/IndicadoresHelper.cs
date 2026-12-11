using Conexa.Domain.Enum;

namespace Conexa.Application.Services
{
    public static class IndicadoresHelper
    {
        /// <summary>
        /// Considera-se evasão qualquer encerramento de vínculo que não seja a conclusão do curso.
        /// </summary>
        public static bool EhEvasao(SituacaoEnum situacao) => situacao != SituacaoEnum.Formado;

        public static decimal Percentual(int parte, int total) =>
            total == 0 ? 0 : Math.Round(parte * 100m / total, 2);

        public static decimal? Media(IEnumerable<int?> valores)
        {
            var lista = valores.Where(v => v.HasValue).Select(v => v!.Value).ToList();
            return lista.Count == 0 ? null : Math.Round((decimal)lista.Average(), 2);
        }

        public static decimal? PercentualVerdadeiro(IEnumerable<bool?> valores)
        {
            var lista = valores.Where(v => v.HasValue).Select(v => v!.Value).ToList();
            return lista.Count == 0 ? null : Percentual(lista.Count(v => v), lista.Count);
        }

        public static string Descricao(MotivoDesligamentoEnum motivo) => motivo switch
        {
            MotivoDesligamentoEnum.ConclusaoDoCurso => "Conclusão do curso",
            MotivoDesligamentoEnum.NaoSeIdentificouComOCurso => "Não se identificou com o curso",
            MotivoDesligamentoEnum.InsatisfacaoComExperienciaAcademica => "Insatisfação com a experiência acadêmica",
            MotivoDesligamentoEnum.DificuldadeFinanceira => "Dificuldade financeira",
            MotivoDesligamentoEnum.TransferenciaParaOutraInstituicao => "Transferência para outra instituição",
            MotivoDesligamentoEnum.MotivosPessoais => "Motivos pessoais",
            MotivoDesligamentoEnum.MotivosProfissionais => "Motivos profissionais",
            MotivoDesligamentoEnum.DificuldadesAcademicas => "Dificuldades acadêmicas",
            MotivoDesligamentoEnum.MudancaDeCarreira => "Mudança de carreira",
            MotivoDesligamentoEnum.ProblemasDeSaude => "Problemas de saúde",
            MotivoDesligamentoEnum.MudancaDeCidade => "Mudança de cidade",
            MotivoDesligamentoEnum.IncompatibilidadeDeHorario => "Incompatibilidade de horário",
            MotivoDesligamentoEnum.Outros => "Outros",
            _ => motivo.ToString()
        };

        public static string Descricao(SituacaoEnum situacao) => situacao switch
        {
            SituacaoEnum.Formado => "Formado",
            SituacaoEnum.Transferido => "Transferido",
            SituacaoEnum.Trancado => "Trancado",
            SituacaoEnum.NaoRenovado => "Não renovou matrícula",
            SituacaoEnum.Desistente => "Desistente",
            _ => situacao.ToString()
        };

        public static string Descricao(UnidadeEnum unidade) => unidade switch
        {
            UnidadeEnum.VoltaRedonda => "Volta Redonda",
            UnidadeEnum.BarraDoPirai => "Barra do Piraí",
            _ => unidade.ToString()
        };
    }
}
