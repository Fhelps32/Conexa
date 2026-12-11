using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    /// <summary>
    /// Resposta de um egresso a um formulário.
    /// </summary>
    public class RespostaForms
    {
        public int IdResposta { get; set; }

        public int IdForms { get; set; }
        public Forms Forms { get; set; } = null!;

        public int IdPessoa { get; set; }
        public Pessoa Pessoa { get; set; } = null!;

        public DateTime DataResposta { get; set; } = DateTime.UtcNow;

        /// <summary>Motivo principal do encerramento do vínculo.</summary>
        public MotivoDesligamentoEnum MotivoPrincipal { get; set; }

        /// <summary>Outros motivos que também contribuíram para a decisão.</summary>
        public ICollection<RespostaMotivoSecundario> MotivosSecundarios { get; set; } = new List<RespostaMotivoSecundario>();

        /// <summary>Descrição livre do motivo (obrigatória quando o motivo é "Outros").</summary>
        public string? DetalheMotivo { get; set; }

        // Avaliações de 1 (muito ruim) a 5 (excelente)
        public int? NotaSatisfacaoGeral { get; set; }
        public int? NotaQualidadeEnsino { get; set; }
        public int? NotaCorpoDocente { get; set; }
        public int? NotaInfraestrutura { get; set; }
        public int? NotaAtendimento { get; set; }

        public bool? RecomendariaInstituicao { get; set; }
        public bool? PretendeRetornar { get; set; }
        public bool? TrabalhaNaArea { get; set; }

        public string? Sugestoes { get; set; }
    }
}
