using Conexa.Application.DTOs;
using Conexa.Application.Services;
using Conexa.Domain.Enum;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EgressosController(CadastroService cadastro) : ControllerBase
    {
        [HttpGet]
        public Task<List<EgressoDto>> Listar(
            [FromQuery] int? idCurso, [FromQuery] SituacaoEnum? situacao, [FromQuery] bool? respondeu, CancellationToken ct) =>
            cadastro.ListarEgressosAsync(idCurso, situacao, respondeu, ct);

        /// <summary>Importa (ou atualiza, pela matrícula) uma lista de egressos.</summary>
        [HttpPost("importar")]
        public Task<ResultadoImportacaoDto> Importar(List<CriarEgressoDto> egressos, CancellationToken ct) =>
            cadastro.ImportarEgressosAsync(egressos, ct);
    }
}
