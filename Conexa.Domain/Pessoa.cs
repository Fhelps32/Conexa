using Conexa.Domain.Enum;

namespace Conexa.Domain
{
    public class Pessoa
    {

        public int IdPessoa { get; set; }

        public int IdTurma { get; set; }
        public Turma Turma { get; set; } = null!;

        public int Idade { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Telefone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;

        public string Matricula { get; set; } = string.Empty;

        public  SituacaoEnum Situacao{ get; set; }
        public SexoEnum Sexo { get; set; }
        public CorEnum Cor { get; set; }
        public NecessidadeEspecialEnum NecessidadeEspecial { get; set; }

        public bool Contatado { get; set; }
        public bool FormsRespondido { get; set; }
        public DateTime? DataContatado { get; set; }
        public DateTime? DataRespondido { get; set; }

        public ICollection<RespostaForms> Respostas { get; set; } = new List<RespostaForms>();
    }
}
