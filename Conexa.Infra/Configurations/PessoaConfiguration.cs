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

            // Matrícula identifica o egresso na importação e nas respostas: precisa ser única.
            e.HasIndex(p => p.Matricula).IsUnique();
            // E-mail é a busca alternativa quando a resposta não traz matrícula.
            e.HasIndex(p => p.Email);

            // Turma 1 ── N Pessoa
            e.HasOne(p => p.Turma)
                .WithMany(t => t.Egressos)
                .HasForeignKey(p => p.IdTurma)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
