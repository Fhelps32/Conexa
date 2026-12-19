namespace Conexa.Domain
{
    /// <summary>Uso de uma pergunta do banco em um formulário.</summary>
    public class FormularioPergunta
    {
        public int IdFormulario { get; set; }
        public int IdPergunta { get; set; }
        public int Ordem { get; set; }

        public Formulario Formulario { get; set; } = null!;
        public Pergunta Pergunta { get; set; } = null!;
    }
}
