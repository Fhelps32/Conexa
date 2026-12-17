using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Conexa.Domain
{
    public class EnvioFormulario
    {
        public int IdEnvioFormulario { get; set; }
        public int IdFormulario { get; set; }
        public int IdPessoa { get; set; }
        public DateTime DataEnvio { get; set; }
        public DateTime DataExpiracao { get; set; }
        public DateTime DataResposta { get; set; }

        public ICollection<Resposta> Resposta { get; set; }
        public Pessoa Pessoa { get; set; }
    }
}
