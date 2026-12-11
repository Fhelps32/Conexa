using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    public class RespostaMotivoSecundario
    {
        public int IdResposta { get; set; }
        public RespostaForms Resposta { get; set; } = null!;

        public MotivoDesligamentoEnum Motivo { get; set; }
    }
}
