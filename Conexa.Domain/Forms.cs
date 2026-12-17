namespace Conexa.Domain
{
    /// <summary>
    /// Formulário (campanha de pesquisa) enviado aos egressos.
    /// Quando IdCurso é nulo, o formulário vale para egressos de todos os cursos.
    /// </summary>
    public class Forms
    {
        public int IdForms { get; set; }

        public string Titulo { get; set; } = string.Empty;
        public string? Descricao { get; set; }

        /// <summary>Link do formulário externo (Microsoft Forms, Google Forms etc.).</summary>
        public string? Link { get; set; }

        public int? IdCurso { get; set; }
        public Curso? Curso { get; set; }

        public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
        public DateTime? DataEncerramento { get; set; }
        public bool Ativo { get; set; } = true;

        public ICollection<RespostaForms> Respostas { get; set; } = new List<RespostaForms>();
    }
}
