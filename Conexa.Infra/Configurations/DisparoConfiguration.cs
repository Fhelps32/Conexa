using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Conexa.Infra.Configurations
{
    public class DisparoConfiguration : IEntityTypeConfiguration<Disparo>
    {
        public void Configure(EntityTypeBuilder<Disparo> e)
        {
            e.ToTable("Disparo");
            e.HasKey(d => d.IdDisparo);
            e.Property(d => d.Nome).HasMaxLength(200).IsRequired();

            // Restrict: um formulário já disparado continua no histórico.
            e.HasOne(d => d.Formulario)
                .WithMany(f => f.Disparos)
                .HasForeignKey(d => d.IdFormulario)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }

    public class EnvioFormularioConfiguration : IEntityTypeConfiguration<EnvioFormulario>
    {
        public void Configure(EntityTypeBuilder<EnvioFormulario> e)
        {
            e.ToTable("EnvioFormulario");
            e.HasKey(x => x.IdEnvioFormulario);
            e.Property(x => x.Codigo).HasMaxLength(64).IsRequired();

            e.HasIndex(x => x.Codigo).IsUnique();
            // Um egresso recebe cada disparo uma única vez.
            e.HasIndex(x => new { x.IdDisparo, x.IdPessoa }).IsUnique();

            // Chave composta: o formulário do envio é sempre o mesmo do disparo.
            e.HasOne(x => x.Disparo)
                .WithMany(d => d.Envios)
                .HasForeignKey(x => new { x.IdDisparo, x.IdFormulario })
                .HasPrincipalKey(d => new { d.IdDisparo, d.IdFormulario })
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Pessoa)
                .WithMany(p => p.Envios)
                .HasForeignKey(x => x.IdPessoa)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
