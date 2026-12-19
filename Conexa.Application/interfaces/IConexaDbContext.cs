using Conexa.Domain;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Application.interfaces
{
    /// <summary>
    /// Contrato de acesso a dados usado pela camada de aplicação.
    /// A implementação concreta (ConexaDbContext) fica na Infra; os serviços dependem só deste contrato.
    /// </summary>
    public interface IConexaDbContext
    {
        DbSet<Curso> Cursos { get; }
        DbSet<Turma> Turmas { get; }
        DbSet<Pessoa> Pessoas { get; }
        DbSet<Formulario> Formularios { get; }
        DbSet<Pergunta> Perguntas { get; }
        DbSet<Disparo> Disparos { get; }
        DbSet<EnvioFormulario> Envios { get; }
        DbSet<Resposta> Respostas { get; }

        // OpcaoPergunta e FormularioPergunta não têm DbSet: são gravadas e lidas
        // pelas navegações de Pergunta e Formulario.

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
