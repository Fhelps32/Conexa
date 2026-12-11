using Conexa.Application.DTOs;
using Conexa.Application.Services;
using Conexa.Domain.Enum;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FormsController(FormsService forms) : ControllerBase
    {
        [HttpGet]
        public Task<List<FormsDto>> Listar([FromQuery] bool? somenteAtivos, CancellationToken ct) => forms.ListarAsync(somenteAtivos, ct);

        [HttpGet("{idForms:int}")]
        public Task<FormsDto> Obter(int idForms, CancellationToken ct) => forms.ObterAsync(idForms, ct);

        [HttpPost]
        public async Task<ActionResult<FormsDto>> Criar(CriarFormsDto dto, CancellationToken ct)
        {
            var criado = await forms.CriarAsync(dto, ct);
            return CreatedAtAction(nameof(Obter), new { idForms = criado.IdForms }, criado);
        }

        [HttpPost("{idForms:int}/encerrar")]
        public async Task<IActionResult> Encerrar(int idForms, CancellationToken ct)
        {
            await forms.EncerrarAsync(idForms, ct);
            return NoContent();
        }

        /// <summary>Egressos que ainda não responderam ao formulário (lista de envio).</summary>
        [HttpGet("{idForms:int}/pendentes")]
        public Task<List<EgressoPendenteDto>> Pendentes(int idForms, CancellationToken ct) => forms.ListarPendentesAsync(idForms, ct);

        /// <summary>Marca egressos como contatados após o envio do formulário.</summary>
        [HttpPost("contatados")]
        public async Task<ActionResult<object>> MarcarContatados(List<int> idsPessoa, CancellationToken ct) =>
            Ok(new { atualizados = await forms.MarcarContatadosAsync(idsPessoa, ct) });

        [HttpGet("{idForms:int}/respostas")]
        public Task<List<RespostaDto>> Respostas(int idForms, [FromQuery] MotivoDesligamentoEnum? motivo, CancellationToken ct) =>
            forms.ListarRespostasAsync(idForms, motivo, ct);

        /// <summary>
        /// Registra a resposta de um egresso. Pode ser chamado pela integração com o Microsoft/Google Forms
        /// (Power Automate, Apps Script) ou pela importação das respostas exportadas.
        /// </summary>
        [HttpPost("{idForms:int}/respostas")]
        public async Task<ActionResult<RespostaDto>> Responder(int idForms, RegistrarRespostaDto dto, CancellationToken ct)
        {
            var resposta = await forms.RegistrarRespostaAsync(idForms, dto, ct);
            return Created($"api/forms/{idForms}/respostas/{resposta.IdResposta}", resposta);
        }
    }
}
