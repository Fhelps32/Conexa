using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    public class Pergunta
    {
        public int IdPergunta { get; set; }
        public string Texto { get; set; } = string.Empty;
        public string? Ajuda { get; set; }
        public TipoPerguntaEnum Tipo { get; set; }
        public bool Obrigatoria { get; set; }

        // Só usados quando Tipo = Nota.
        public int? EscalaMinimo { get; set; }
        public int? EscalaMaximo { get; set; }
        public string? RotuloMinimo { get; set; }
        public string? RotuloMaximo { get; set; }

        // Só preenchida em escolha única e múltipla escolha.
        public ICollection<OpcaoPergunta> Opcoes { get; set; } = new List<OpcaoPergunta>();
        public ICollection<FormularioPergunta> Formularios { get; set; } = new List<FormularioPergunta>();
        public ICollection<Resposta> Respostas { get; set; } = new List<Resposta>();
    }
}
