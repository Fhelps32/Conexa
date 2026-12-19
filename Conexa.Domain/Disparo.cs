namespace Conexa.Domain
{
    public class Disparo
    {
        public int IdDisparo { get; set; }
        public int IdFormulario { get; set; }
        public string Nome { get; set; } = string.Empty;
        public DateTime DataDisparo { get; set; }
        public DateTime DataLimite { get; set; }

        public Formulario Formulario { get; set; } = null!;
        public ICollection<EnvioFormulario> Envios { get; set; } = new List<EnvioFormulario>();
    }
}
