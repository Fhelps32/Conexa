using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class RespostaFormsConfiguration : IEntityTypeConfiguration<Resposta>
    {
        public void Configure(EntityTypeBuilder<Resposta> e)
        {
            e.ToTable("Resposta");
            e.HasKey(r => r.IdResposta);
            e.Property(r => r.ValorTexto).HasMaxLength(2000);

            // HasFilter(null): o índice vale também quando IdOpcao é nulo, então texto,
            // nota e sim/não só podem ter uma linha por pergunta em cada envio.
            e.HasIndex(r => new { r.IdEnvioFormulario, r.IdPergunta, r.IdOpcao })
                .IsUnique()
                .HasFilter(null);

            e.HasOne(r => r.EnvioFormulario)
                .WithMany(x => x.Respostas)
                .HasForeignKey(r => r.IdEnvioFormulario)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Pergunta)
                .WithMany(p => p.Respostas)
                .HasForeignKey(r => r.IdPergunta)
                .OnDelete(DeleteBehavior.Restrict);

            // Chave composta: a opção marcada tem de ser da própria pergunta.
            // Sem cascata: uma opção que já tem resposta não pode ser excluída.
            e.HasOne(r => r.Opcao)
                .WithMany()
                .HasForeignKey(r => new { r.IdPergunta, r.IdOpcao })
                .HasPrincipalKey(o => new { o.IdPergunta, o.IdOpcao })
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
