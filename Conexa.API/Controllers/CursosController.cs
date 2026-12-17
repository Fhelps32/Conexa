using Conexa.Application.DTOs;
using Conexa.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CursosController(CadastroService cadastro) : ControllerBase
    {
        [HttpGet]
        public Task<List<CursoDto>> Listar(CancellationToken ct) => cadastro.ListarCursosAsync(ct);

        [HttpPost]
        public async Task<ActionResult<CursoDto>> Criar(CriarCursoDto dto, CancellationToken ct)
        {
            var curso = await cadastro.CriarCursoAsync(dto, ct);
            return Created($"api/cursos/{curso.IdCurso}", curso);
        }

        [HttpGet("{idCurso:int}/turmas")]
        public Task<List<TurmaDto>> Turmas(int idCurso, CancellationToken ct) => cadastro.ListarTurmasAsync(idCurso, ct);
    }
}
