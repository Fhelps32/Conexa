using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class FormsConfiguration : IEntityTypeConfiguration<Forms>
    {
        public void Configure(EntityTypeBuilder<Forms> e)
        {
            e.ToTable("Forms");
            e.HasKey(f => f.IdForms);
            e.Property(f => f.Titulo).HasMaxLength(200).IsRequired();
            e.Property(f => f.Descricao).HasMaxLength(1000);
            e.Property(f => f.Link).HasMaxLength(500);

            // Curso 0..1 ── N Forms (IdCurso nulo = formulário para todos os cursos).
            // WithMany() sem navegação: Curso não precisa conhecer seus formulários.
            e.HasOne(f => f.Curso)
                .WithMany()
                .HasForeignKey(f => f.IdCurso)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
