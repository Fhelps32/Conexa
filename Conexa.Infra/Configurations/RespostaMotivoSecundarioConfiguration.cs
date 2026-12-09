using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class RespostaMotivoSecundarioConfiguration : IEntityTypeConfiguration<RespostaMotivoSecundario>
    {
        public void Configure(EntityTypeBuilder<RespostaMotivoSecundario> e)
        {
            e.ToTable("RespostaMotivoSecundario");

            // Chave composta: o mesmo motivo não se repete na mesma resposta.
            e.HasKey(m => new { m.IdResposta, m.Motivo });

            e.HasOne(m => m.Resposta)
                .WithMany(r => r.MotivosSecundarios)
                .HasForeignKey(m => m.IdResposta)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
