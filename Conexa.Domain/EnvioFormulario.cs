using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    public class EnvioFormulario
    {
        public int IdEnvioFormulario { get; set; }
        public int IdDisparo { get; set; }
        public int IdFormulario { get; set; }
        public int IdPessoa { get; set; }

        /// <summary>Código aleatório do link de resposta do egresso.</summary>
        public string Codigo { get; set; } = string.Empty;
        public StatusEnvioEnum Status { get; set; } = StatusEnvioEnum.Pendente;

        public DateTime? DataEnvio { get; set; }
        public DateTime DataExpiracao { get; set; }
        public DateTime? DataResposta { get; set; }

        public Disparo Disparo { get; set; } = null!;
        public Pessoa Pessoa { get; set; } = null!;
        public ICollection<Resposta> Respostas { get; set; } = new List<Resposta>();
    }
}
