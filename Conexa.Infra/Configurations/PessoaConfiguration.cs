using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class PessoaConfiguration : IEntityTypeConfiguration<Pessoa>
    {
        public void Configure(EntityTypeBuilder<Pessoa> e)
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
        }
    }
}
