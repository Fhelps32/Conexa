using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class PerguntaConfiguration : IEntityTypeConfiguration<Pergunta>
    {
        public void Configure(EntityTypeBuilder<Pergunta> e)
        {
            e.ToTable("Pergunta");
            e.HasKey(p => p.IdPergunta);
            e.Property(p => p.Texto).HasMaxLength(500).IsRequired();
            e.Property(p => p.Ajuda).HasMaxLength(200);
            e.Property(p => p.RotuloMinimo).HasMaxLength(60);
            e.Property(p => p.RotuloMaximo).HasMaxLength(60);
        }
    }

    public class OpcaoPerguntaConfiguration : IEntityTypeConfiguration<OpcaoPergunta>
    {
        public void Configure(EntityTypeBuilder<OpcaoPergunta> e)
        {
            e.ToTable("OpcaoPergunta");
            e.HasKey(o => o.IdOpcao);
            e.Property(o => o.Texto).HasMaxLength(120).IsRequired();

            // Cascade: excluir a pergunta exclui as opções (se nenhuma tiver resposta).
            e.HasOne(o => o.Pergunta)
                .WithMany(p => p.Opcoes)
                .HasForeignKey(o => o.IdPergunta)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }

    public class FormularioPerguntaConfiguration : IEntityTypeConfiguration<FormularioPergunta>
    {
        public void Configure(EntityTypeBuilder<FormularioPergunta> e)
        {
            e.ToTable("FormularioPergunta");
            e.HasKey(fp => new { fp.IdFormulario, fp.IdPergunta });

            e.HasOne(fp => fp.Formulario)
                .WithMany(f => f.Perguntas)
                .HasForeignKey(fp => fp.IdFormulario)
                .OnDelete(DeleteBehavior.Cascade);

            // Restrict: uma pergunta em uso precisa sair dos formulários antes de ser excluída.
            e.HasOne(fp => fp.Pergunta)
                .WithMany(p => p.Formularios)
                .HasForeignKey(fp => fp.IdPergunta)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
