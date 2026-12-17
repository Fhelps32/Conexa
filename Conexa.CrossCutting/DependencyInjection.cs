using Conexa.Application.interfaces;
using Conexa.Application.Services;
using Conexa.Infra;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Conexa.CrossCutting
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddConexa(this IServiceCollection services, IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("Conexa")
                ?? throw new InvalidOperationException("Connection string 'Conexa' não configurada.");

            services.AddDbContext<ConexaDbContext>(options =>
                options.UseSqlServer(connectionString, sql =>
                    sql.MigrationsAssembly(typeof(ConexaDbContext).Assembly.FullName)));

            services.AddScoped<IConexaDbContext>(sp => sp.GetRequiredService<ConexaDbContext>());

            services.AddScoped<CadastroService>();
            services.AddScoped<FormsService>();
            services.AddScoped<IndicadoresService>();

            return services;
        }
    }
}
