using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Conexa.Domain
{
    public class Resposta
    {
        public int IdResposta { get; set; }
        public int IdPergunta { get; set; }
        public int IdOpcao { get; set; }
        public int ValorNumero { get; set; }
        public bool ValorBooleano { get; set; }
        public string ValorTexto { get; set; } = string.Empty;

        public Pergunta Pergunta { get; set; } = null!; 

    }
}
