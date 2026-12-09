using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class RespostaFormsConfiguration : IEntityTypeConfiguration<RespostaForms>
    {
        public void Configure(EntityTypeBuilder<RespostaForms> e)
        {
            e.ToTable("RespostaForms");
            e.HasKey(r => r.IdResposta);
            e.Property(r => r.DetalheMotivo).HasMaxLength(1000);
            e.Property(r => r.Sugestoes).HasMaxLength(2000);

            // Um egresso responde cada formulário uma única vez (garantido também no banco).
            e.HasIndex(r => new { r.IdForms, r.IdPessoa }).IsUnique();
            // Acelera os agrupamentos dos indicadores por motivo.
            e.HasIndex(r => r.MotivoPrincipal);

            // Forms 1 ── N RespostaForms. Cascade: excluir o formulário exclui suas respostas.
            e.HasOne(r => r.Forms)
                .WithMany(f => f.Respostas)
                .HasForeignKey(r => r.IdForms)
                .OnDelete(DeleteBehavior.Cascade);

            // Pessoa 1 ── N RespostaForms. Restrict: evita perder respostas ao excluir um egresso
            // e evita múltiplos caminhos de cascata no SQL Server.
            e.HasOne(r => r.Pessoa)
                .WithMany(p => p.Respostas)
                .HasForeignKey(r => r.IdPessoa)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
