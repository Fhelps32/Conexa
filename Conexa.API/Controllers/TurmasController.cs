using Conexa.Application.DTOs;
using Conexa.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TurmasController(CadastroService cadastro) : ControllerBase
    {
        [HttpGet]
        public Task<List<TurmaDto>> Listar([FromQuery] int? idCurso, CancellationToken ct) => cadastro.ListarTurmasAsync(idCurso, ct);

        [HttpPost]
        public async Task<ActionResult<TurmaDto>> Criar(CriarTurmaDto dto, CancellationToken ct)
        {
            var turma = await cadastro.CriarTurmaAsync(dto, ct);
            return Created($"api/turmas/{turma.IdTurma}", turma);
        }
    }
}
