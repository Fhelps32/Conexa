using Conexa.Domain;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Application.interfaces
{
    public interface IConexaDbContext
    {
        DbSet<Curso> Cursos { get; }
        DbSet<Turma> Turmas { get; }
        DbSet<Pessoa> Pessoas { get; }
        DbSet<Forms> Forms { get; }
        DbSet<RespostaForms> Respostas { get; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
