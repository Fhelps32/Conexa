using Conexa.Domain.Enum;
using System.Security.Principal;

namespace Conexa.Domain
{
    public class Curso

    {
        public int IdCurso { get; set; }
        public string Nome { get; set; } = String.Empty;

        public EscolaridadeEnum Escolaridade { get; set; }
        public UnidadeEnum Unidade { get; set; }
        public TurnoEnum Turno { get; set; }

        public ICollection<Turma> Turmas { get; set; } = new List<Turma>();
    }
}
