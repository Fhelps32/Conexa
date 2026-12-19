using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    public class OpcaoPergunta
    {
        public int IdOpcao { get; set; }
        public int IdPergunta { get; set; }
        public string Texto { get; set; } = string.Empty;
        public int Ordem { get; set; }

        /// <summary>Pede um texto junto da alternativa, como em "Outro (qual?)".</summary>
        public bool ExigeDetalhe { get; set; }

        /// <summary>Permite somar motivos de saída entre formulários diferentes.</summary>
        public MotivoDesligamentoEnum? MotivoDesligamento { get; set; }

        public Pergunta Pergunta { get; set; } = null!;
    }
}
