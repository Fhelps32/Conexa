using Conexa.Application.interfaces;
using Conexa.Domain;
using Microsoft.EntityFrameworkCore;

namespace Conexa.Infra
{
    public class ConexaDbContext(DbContextOptions<ConexaDbContext> options) : DbContext(options), IConexaDbContext
    {
        public DbSet<Curso> Cursos => Set<Curso>();
        public DbSet<Turma> Turmas => Set<Turma>();
        public DbSet<Pessoa> Pessoas => Set<Pessoa>();
        public DbSet<Forms> Forms => Set<Forms>();
        public DbSet<RespostaForms> Respostas => Set<RespostaForms>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Curso>(e =>
            {
                e.ToTable("Curso");
                e.HasKey(c => c.IdCurso);
                e.Property(c => c.Nome).HasMaxLength(200).IsRequired();
            });

            modelBuilder.Entity<Turma>(e =>
            {
                e.ToTable("Turma");
                e.HasKey(t => t.IdTurma);
                e.Property(t => t.Perletivo).HasMaxLength(20);
                e.HasOne(t => t.Curso)
                    .WithMany(c => c.Turmas)
                    .HasForeignKey(t => t.IdCurso)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Pessoa>(e =>
            {
                e.ToTable("Pessoa");
                e.HasKey(p => p.IdPessoa);
                e.Property(p => p.Nome).HasMaxLength(200).IsRequired();
                e.Property(p => p.Matricula).HasMaxLength(30).IsRequired();
                e.Property(p => p.Email).HasMaxLength(200);
                e.Property(p => p.Telefone).HasMaxLength(30);
                e.HasIndex(p => p.Matricula).IsUnique();
                e.HasIndex(p => p.Email);
                e.HasOne(p => p.Turma)
                    .WithMany(t => t.Egressos)
                    .HasForeignKey(p => p.IdTurma)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Forms>(e =>
            {
                e.ToTable("Forms");
                e.HasKey(f => f.IdForms);
                e.Property(f => f.Titulo).HasMaxLength(200).IsRequired();
                e.Property(f => f.Descricao).HasMaxLength(1000);
                e.Property(f => f.Link).HasMaxLength(500);
                e.HasOne(f => f.Curso)
                    .WithMany()
                    .HasForeignKey(f => f.IdCurso)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<RespostaForms>(e =>
            {
                e.ToTable("RespostaForms");
                e.HasKey(r => r.IdResposta);
                e.Property(r => r.DetalheMotivo).HasMaxLength(1000);
                e.Property(r => r.Sugestoes).HasMaxLength(2000);
                e.HasIndex(r => new { r.IdForms, r.IdPessoa }).IsUnique();
                e.HasIndex(r => r.MotivoPrincipal);
                e.HasOne(r => r.Forms)
                    .WithMany(f => f.Respostas)
                    .HasForeignKey(r => r.IdForms)
                    .OnDelete(DeleteBehavior.Cascade);
                e.HasOne(r => r.Pessoa)
                    .WithMany(p => p.Respostas)
                    .HasForeignKey(r => r.IdPessoa)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<RespostaMotivoSecundario>(e =>
            {
                e.ToTable("RespostaMotivoSecundario");
                e.HasKey(m => new { m.IdResposta, m.Motivo });
                e.HasOne(m => m.Resposta)
                    .WithMany(r => r.MotivosSecundarios)
                    .HasForeignKey(m => m.IdResposta)
                    .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}
