using Conexa.Application.interfaces;
using Conexa.Domain;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Infra
{
    public class ConexaDbContext(DbContextOptions<ConexaDbContext> options) : DbContext(options), IConexaDbContext
    {
        // Set<T>() devolve o DbSet gerenciado pelo próprio contexto. Propriedades só com
        // "get" automático ({ get; }) ficariam nulas, porque o EF não as preenche.
        public DbSet<Curso> Cursos => Set<Curso>();
        public DbSet<Turma> Turmas => Set<Turma>();
        public DbSet<Pessoa> Pessoas => Set<Pessoa>();
        public DbSet<Formulario> Formularios => Set<Formulario>();
        public DbSet<Pergunta> Perguntas => Set<Pergunta>();
        public DbSet<Disparo> Disparos => Set<Disparo>();
        public DbSet<EnvioFormulario> Envios => Set<EnvioFormulario>();
        public DbSet<Resposta> Respostas => Set<Resposta>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Aplica todas as classes IEntityTypeConfiguration<T> da pasta Configurations.
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(ConexaDbContext).Assembly);
        }
    }
}
