using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Conexa.Domain
{
    public class Formulario
    {
        public int IdFormulario { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public ICollection<Pergunta> Pergunta { get; set; } = new List<Pergunta>();

        

    }
}
