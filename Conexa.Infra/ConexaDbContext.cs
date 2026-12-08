using Conexa.Application.interfaces;
using Conexa.Domain;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Conexa.Infra
{
    public class ConexaDbContext : DbContext, IConexaDbContext
    {
        public DbSet<Curso> Cursos { get; }
        public DbSet<Pessoa> Pessoas { get; }

        public ConexaDbContext(DbContextOptions<ConexaDbContext> options) : base(options)
        {
           
        }
    }
}
