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
        DbSet<Forms> Forms { get; }
        DbSet<RespostaForms> Respostas { get; }

        // RespostaMotivoSecundario não tem DbSet: é parte da RespostaForms e é
        // gravada/lida pela navegação RespostaForms.MotivosSecundarios.

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
