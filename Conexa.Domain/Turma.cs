namespace Conexa.Domain
{
    public class Turma
    {
        public int IdTurma { get; set; }


        public int IdCurso { get; set; }
        public Curso Curso { get; set; } = null!;

        public int Periodo { get; set; }
        public string Perletivo { get; set; } = string.Empty;

        public ICollection<Pessoa> Egressos { get; set; } = new List<Pessoa>();
    }
}
