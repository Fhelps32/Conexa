using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Conexa.Infra.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Curso",
                columns: table => new
                {
                    IdCurso = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nome = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Escolaridade = table.Column<int>(type: "int", nullable: false),
                    Unidade = table.Column<int>(type: "int", nullable: false),
                    Turno = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Curso", x => x.IdCurso);
                });

            migrationBuilder.CreateTable(
                name: "Forms",
                columns: table => new
                {
                    IdForms = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Titulo = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Descricao = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    Link = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IdCurso = table.Column<int>(type: "int", nullable: true),
                    DataCriacao = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DataEncerramento = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Ativo = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Forms", x => x.IdForms);
                    table.ForeignKey(
                        name: "FK_Forms_Curso_IdCurso",
                        column: x => x.IdCurso,
                        principalTable: "Curso",
                        principalColumn: "IdCurso",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Turma",
                columns: table => new
                {
                    IdTurma = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdCurso = table.Column<int>(type: "int", nullable: false),
                    Periodo = table.Column<int>(type: "int", nullable: false),
                    Perletivo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Turma", x => x.IdTurma);
                    table.ForeignKey(
                        name: "FK_Turma_Curso_IdCurso",
                        column: x => x.IdCurso,
                        principalTable: "Curso",
                        principalColumn: "IdCurso",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Pessoa",
                columns: table => new
                {
                    IdPessoa = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdTurma = table.Column<int>(type: "int", nullable: false),
                    Idade = table.Column<int>(type: "int", nullable: false),
                    Nome = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Telefone = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Matricula = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Situacao = table.Column<int>(type: "int", nullable: false),
                    Sexo = table.Column<int>(type: "int", nullable: false),
                    Cor = table.Column<int>(type: "int", nullable: false),
                    NecessidadeEspecial = table.Column<int>(type: "int", nullable: false),
                    Contatado = table.Column<bool>(type: "bit", nullable: false),
                    FormsRespondido = table.Column<bool>(type: "bit", nullable: false),
                    DataContatado = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DataRespondido = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pessoa", x => x.IdPessoa);
                    table.ForeignKey(
                        name: "FK_Pessoa_Turma_IdTurma",
                        column: x => x.IdTurma,
                        principalTable: "Turma",
                        principalColumn: "IdTurma",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RespostaForms",
                columns: table => new
                {
                    IdResposta = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdForms = table.Column<int>(type: "int", nullable: false),
                    IdPessoa = table.Column<int>(type: "int", nullable: false),
                    DataResposta = table.Column<DateTime>(type: "datetime2", nullable: false),
                    MotivoPrincipal = table.Column<int>(type: "int", nullable: false),
                    DetalheMotivo = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    NotaSatisfacaoGeral = table.Column<int>(type: "int", nullable: true),
                    NotaQualidadeEnsino = table.Column<int>(type: "int", nullable: true),
                    NotaCorpoDocente = table.Column<int>(type: "int", nullable: true),
                    NotaInfraestrutura = table.Column<int>(type: "int", nullable: true),
                    NotaAtendimento = table.Column<int>(type: "int", nullable: true),
                    RecomendariaInstituicao = table.Column<bool>(type: "bit", nullable: true),
                    PretendeRetornar = table.Column<bool>(type: "bit", nullable: true),
                    TrabalhaNaArea = table.Column<bool>(type: "bit", nullable: true),
                    Sugestoes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RespostaForms", x => x.IdResposta);
                    table.ForeignKey(
                        name: "FK_RespostaForms_Forms_IdForms",
                        column: x => x.IdForms,
                        principalTable: "Forms",
                        principalColumn: "IdForms",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RespostaForms_Pessoa_IdPessoa",
                        column: x => x.IdPessoa,
                        principalTable: "Pessoa",
                        principalColumn: "IdPessoa",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RespostaMotivoSecundario",
                columns: table => new
                {
                    IdResposta = table.Column<int>(type: "int", nullable: false),
                    Motivo = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RespostaMotivoSecundario", x => new { x.IdResposta, x.Motivo });
                    table.ForeignKey(
                        name: "FK_RespostaMotivoSecundario_RespostaForms_IdResposta",
                        column: x => x.IdResposta,
                        principalTable: "RespostaForms",
                        principalColumn: "IdResposta",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Forms_IdCurso",
                table: "Forms",
                column: "IdCurso");

            migrationBuilder.CreateIndex(
                name: "IX_Pessoa_Email",
                table: "Pessoa",
                column: "Email");

            migrationBuilder.CreateIndex(
                name: "IX_Pessoa_IdTurma",
                table: "Pessoa",
                column: "IdTurma");

            migrationBuilder.CreateIndex(
                name: "IX_Pessoa_Matricula",
                table: "Pessoa",
                column: "Matricula",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RespostaForms_IdForms_IdPessoa",
                table: "RespostaForms",
                columns: new[] { "IdForms", "IdPessoa" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RespostaForms_IdPessoa",
                table: "RespostaForms",
                column: "IdPessoa");

            migrationBuilder.CreateIndex(
                name: "IX_RespostaForms_MotivoPrincipal",
                table: "RespostaForms",
                column: "MotivoPrincipal");

            migrationBuilder.CreateIndex(
                name: "IX_Turma_IdCurso",
                table: "Turma",
                column: "IdCurso");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RespostaMotivoSecundario");

            migrationBuilder.DropTable(
                name: "RespostaForms");

            migrationBuilder.DropTable(
                name: "Forms");

            migrationBuilder.DropTable(
                name: "Pessoa");

            migrationBuilder.DropTable(
                name: "Turma");

            migrationBuilder.DropTable(
                name: "Curso");
        }
    }
}
