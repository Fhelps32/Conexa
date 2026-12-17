using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class TurmaConfiguration : IEntityTypeConfiguration<Turma>
    {
        public void Configure(EntityTypeBuilder<Turma> e)
        {
            e.ToTable("Turma");
            e.HasKey(t => t.IdTurma);
            e.Property(t => t.Perletivo).HasMaxLength(20);

            // Curso 1 ── N Turma. Restrict: não apaga turmas (e egressos) ao excluir um curso.
            e.HasOne(t => t.Curso)
                .WithMany(c => c.Turmas)
                .HasForeignKey(t => t.IdCurso)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
