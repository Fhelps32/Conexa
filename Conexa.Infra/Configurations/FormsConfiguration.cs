using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class FormsConfiguration : IEntityTypeConfiguration<Formulario>
    {
        public void Configure(EntityTypeBuilder<Formulario> e)
        {
            e.ToTable("Formulario");
            e.HasKey(f => f.IdFormulario);
            e.Property(f => f.Titulo).HasMaxLength(200).IsRequired();
            e.Property(f => f.Descricao).HasMaxLength(1000);
       

        }
    }
}
