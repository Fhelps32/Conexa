using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Conexa.Domain
{
    public class Disparo
    {
        public int IdDisparo { get; set; }
        public int IdFormulario { get; set; }
        public string Nome { get; set; } = string.Empty;
        public DateTime DataDisparo { get; set; }
        public DateTime DataLimite { get; set; }
        public ICollection <EnvioFormulario> EnvioFormulario { get; set; }



    }
}
