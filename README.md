# Conexa — Acompanhamento de Egressos

API para acompanhar ex-alunos: envio de formulários, registro das respostas e geração de
indicadores sobre **por que** os alunos encerraram o vínculo com a instituição.

## Arquitetura

| Projeto | Responsabilidade |
|---|---|
| `Conexa.Domain` | Entidades (`Curso`, `Turma`, `Pessoa`, `Forms`, `RespostaForms`) e enums |
| `Conexa.Application` | DTOs e regras de negócio (`CadastroService`, `FormsService`, `IndicadoresService`) |
| `Conexa.Infra` | `ConexaDbContext` (EF Core + SQL Server) e migrations |
| `Conexa.CrossCutting` | Injeção de dependências (`AddConexa`) |
| `Conexa.API` | Controllers REST + Swagger |

## Fluxo

1. **Cadastro acadêmico** — cursos, turmas e egressos (`POST /api/egressos/importar` aceita lote e atualiza pela matrícula).
2. **Formulário** — `POST /api/forms` cria a pesquisa (geral ou de um curso, com o link do Microsoft/Google Forms).
3. **Envio** — `GET /api/forms/{id}/pendentes` gera a lista de quem ainda não respondeu;
   `POST /api/forms/contatados` registra o envio.
4. **Respostas** — `POST /api/forms/{id}/respostas` grava a resposta, identificando o egresso pela matrícula ou e-mail.
   Pode ser chamado por Power Automate / Apps Script a cada envio do formulário.
5. **Indicadores** — endpoints em `/api/indicadores`.

### O que o formulário coleta

- **Motivo principal** do desligamento (`MotivoDesligamentoEnum`): conclusão do curso, não se identificou com o curso,
  insatisfação com a experiência acadêmica, dificuldade financeira, transferência, motivos pessoais, motivos profissionais,
  dificuldades acadêmicas, mudança de carreira, saúde, mudança de cidade, incompatibilidade de horário, outros (com descrição).
- **Motivos secundários** (opcional, múltipla escolha).
- **Notas de 1 a 5**: satisfação geral, qualidade do ensino, corpo docente, infraestrutura, atendimento.
- Recomendaria a instituição? Pretende retornar? Trabalha na área? Sugestões.

## Indicadores

Filtros comuns (query string): `idCurso`, `unidade`, `escolaridade`, `idForms`, `respondidoDe`, `respondidoAte`.

| Endpoint | Retorno |
|---|---|
| `GET /api/indicadores/resumo` | total de egressos, contatados, respostas, taxa de resposta, formados, evadidos, taxa de evasão, distribuição por situação |
| `GET /api/indicadores/motivos` | ranking de motivos (`somenteEvasao=true` exclui concluintes; `incluirSecundarios=true` soma os secundários) |
| `GET /api/indicadores/cursos` | por curso: evasão, formados, taxa de resposta, motivo mais recorrente, satisfação média |
| `GET /api/indicadores/cursos/motivos` | distribuição dos motivos dentro de cada curso |
| `GET /api/indicadores/avaliacao` | médias das notas e percentuais de recomendação/retorno |
| `GET /api/indicadores/evolucao` | respostas por mês |
| `GET /api/indicadores/motivos/opcoes` | lista de motivos (para montar o formulário) |

Os itens de contagem vêm no formato `{ codigo, descricao, quantidade, percentual }`, pronto para gráficos.

**Definições**

- *Evasão*: todo egresso cuja situação acadêmica não é `Formado` (Transferido, Trancado, Não renovado, Desistente).
- *Situação acadêmica* (`Pessoa.Situacao`) vem do sistema acadêmico; *motivo* vem do que o egresso respondeu.
  Os dois são guardados separadamente para permitir cruzar, por exemplo, “trancados por dificuldade financeira”.
- Se um egresso responder mais de um formulário, os indicadores usam apenas a resposta mais recente.

## Como rodar

Requisitos: .NET 8 SDK e SQL Server. Ajuste `ConnectionStrings:Conexa` em `Conexa.API/appsettings.json`.

```bash
dotnet tool install --global dotnet-ef --version 8.0.*
dotnet ef database update --project Conexa.Infra --startup-project Conexa.API
dotnet run --project Conexa.API
```

Swagger: `http://localhost:5042/swagger`.

## Documentação

- [Análise arquitetural e de segurança](docs/ARQUITETURA.md): diagnóstico, recomendações e plano de implementação.
