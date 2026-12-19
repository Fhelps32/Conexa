namespace Conexa.Domain
{
    public class Formulario
    {
        public int IdFormulario { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public ICollection<FormularioPergunta> Perguntas { get; set; } = new List<FormularioPergunta>();
        public ICollection<Disparo> Disparos { get; set; } = new List<Disparo>();
    }
}
