using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class CursoConfiguration : IEntityTypeConfiguration<Curso>
    {
        public void Configure(EntityTypeBuilder<Curso> e)
        {
            e.ToTable("Curso");
            e.HasKey(c => c.IdCurso);
            e.Property(c => c.Nome).HasMaxLength(200).IsRequired();
        }
    }
}
