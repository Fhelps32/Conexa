namespace Conexa.Domain
{
    /// <summary>
    /// Resposta a uma pergunta dentro de um envio. Na múltipla escolha há uma linha por opção marcada.
    /// </summary>
    public class Resposta
    {
        public int IdResposta { get; set; }
        public int IdEnvioFormulario { get; set; }
        public int IdPergunta { get; set; }

        // Cada tipo de pergunta preenche só o campo que usa; os demais ficam nulos.
        public int? IdOpcao { get; set; }
        public int? ValorNumero { get; set; }
        public bool? ValorBooleano { get; set; }
        public string? ValorTexto { get; set; }

        public EnvioFormulario EnvioFormulario { get; set; } = null!;
        public Pergunta Pergunta { get; set; } = null!;
        public OpcaoPergunta? Opcao { get; set; }
    }
}
