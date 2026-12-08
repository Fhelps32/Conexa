using Conexa.Domain;
using Microsoft.EntityFrameworkCore;


namespace Conexa.Application.interfaces
{
    public interface IConexaDbContext
    {
        DbSet<Curso> Cursos { get; }
        DbSet<Pessoa> Pessoas { get; }


        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);

    }
}
