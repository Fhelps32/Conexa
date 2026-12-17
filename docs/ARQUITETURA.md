# Conexa: análise arquitetural e de segurança

> Documento de referência para as próximas etapas do projeto Conexa (Acompanhamento de Egressos).
> Analisa o código do branch `claude/optimistic-noether-js5p8y`, o mesmo do PR #1.
> Os exemplos de código usam as convenções do próprio projeto: .NET 8, EF Core 8, SQL Server, chaves `IdX`,
> nomes em português e construtores primários. **São propostas e não estão aplicados ao código.**

## Sumário

1. [Diagnóstico do projeto atual](#1-diagnóstico-do-projeto-atual)
2. [Características que guiam a escolha](#2-características-que-guiam-a-escolha)
3. [Arquiteturas avaliadas](#3-arquiteturas-avaliadas)
4. [Clean Architecture aplicada ao Conexa](#4-clean-architecture-aplicada-ao-conexa)
5. [Interfaces, inversão e injeção de dependência](#5-interfaces-inversão-e-injeção-de-dependência)
6. [Segurança (Security by Design)](#6-segurança-security-by-design)
7. [Tratamento de exceções](#7-tratamento-de-exceções)
8. [Padrões de projeto: quando vale a pena](#8-padrões-de-projeto-quando-vale-a-pena)
9. [Estrutura de pastas proposta](#9-estrutura-de-pastas-proposta)
10. [Estratégia de testes](#10-estratégia-de-testes)
11. [Evolução e escalabilidade](#11-evolução-e-escalabilidade)
12. [Recomendação final](#12-recomendação-final)
13. [Plano de implementação em etapas](#13-plano-de-implementação-em-etapas)

---

## 1. Diagnóstico do projeto atual

### 1.1 O que existe

| Projeto | Papel atual | Depende de |
|---|---|---|
| `Conexa.Domain` | Entidades anêmicas (`Curso`, `Turma`, `Pessoa`, `Forms`, `RespostaForms`, `RespostaMotivoSecundario`) e enums | — |
| `Conexa.Application` | `IConexaDbContext`, DTOs (records), serviços por assunto (`CadastroService`, `FormsService`, `IndicadoresService`), exceções | Domain, EF Core |
| `Conexa.Infra` | `ConexaDbContext`, `Configurations/` (`IEntityTypeConfiguration<T>`), `Migrations/` | Application, Domain, SQL Server |
| `Conexa.CrossCutting` | Composition root: `AddConexa()` registra contexto e serviços | todos |
| `Conexa.API` | Controllers REST, `TratamentoErrosMiddleware`, Swagger (só em Development) | CrossCutting |

O código tem cerca de 1.500 linhas, uma equipe pequena, um banco e um único processo.

**Pontos fortes que devem ser mantidos:**
- As dependências já apontam para dentro. O Domain não depende de nada e a Infra implementa o contrato definido na Application.
- Os controllers são finos e delegam tudo aos serviços.
- A API recebe e devolve DTOs, nunca entidades. Isso evita *mass assignment* e vazamento de colunas.
- As consultas são feitas só por LINQ/EF, sem SQL concatenado. Por isso, hoje não há vetor de SQL Injection.
- O Swagger só é exposto em Development.
- O banco garante as regras de unicidade: matrícula única e uma resposta por egresso em cada formulário.

### 1.2 Achados de segurança (por gravidade)

| # | Gravidade | Achado | Onde |
|---|---|---|---|
| S1 | **Crítica** | **Nenhum endpoint exige autenticação.** Qualquer pessoa com a URL lista nome, e-mail, telefone, cor/raça e deficiência de todos os egressos (`GET /api/egressos`, `GET /api/forms/{id}/pendentes`) e pode criar, alterar ou importar dados. Os pacotes `JwtBearer` e `Identity` estão referenciados, mas não são usados. | `Program.cs`, todos os controllers |
| S2 | **Crítica** | **Personificação nas respostas.** O egresso é identificado só pela matrícula ou pelo e-mail enviados no corpo da requisição. Quem souber a matrícula de outra pessoa responde em nome dela. A matrícula costuma ser sequencial e fácil de adivinhar. | `FormsService.RegistrarRespostaAsync` |
| S3 | **Alta** | **Dados pessoais sensíveis (LGPD, art. 5º, II).** `Cor` (origem racial), `NecessidadeEspecial` (saúde) e o motivo "Problemas de saúde" estão em texto claro, sem restrição de acesso, e saem no `EgressoDto`. | `Pessoa`, `EgressoDto` |
| S4 | **Alta** | **Enumeração de egressos.** A mensagem "Egresso não encontrado para a matrícula/e-mail" diferencia matrícula existente de inexistente, o que permite descobrir quem estudou na instituição. | `FormsService.LocalizarEgressoAsync` |
| S5 | **Alta** | **Reidentificação por indicadores.** Os filtros por curso, unidade e período podem gerar grupos de 1 ou 2 pessoas. Um "motivo: problemas de saúde" num curso com dois respondentes identifica a pessoa. | `IndicadoresService` |
| S6 | Média | **Erros inesperados fora do padrão.** O middleware trata só as exceções de negócio. Uma falha de banco devolve 500 sem corpo padronizado e sem identificador para rastrear. Em Development aparece a página com stack trace (aceitável lá, mas precisa ficar restrita a esse ambiente). | `TratamentoErrosMiddleware` |
| S7 | Média | **Sem limitação de taxa (rate limiting).** O endpoint de respostas e a busca por matrícula aceitam tentativas ilimitadas. | `Program.cs` |
| S8 | Média | **Sem trilha de auditoria.** Não há registro de quem consultou ou exportou dados pessoais, o que a LGPD (art. 37) espera. | — |
| S9 | Média | **Importação sem limite.** `POST /api/egressos/importar` aceita lista de qualquer tamanho, o que permite esgotar memória e banco. | `EgressosController` |
| S10 | Baixa | **Configuração.** A connection string está em `appsettings.json`. Hoje usa autenticação integrada, sem senha, mas não há estratégia de secrets para produção. Também não há HSTS, e `AllowedHosts` é `*`. | `appsettings.json`, `Program.cs` |
| S11 | Baixa | **Versões misturadas.** Os pacotes ASP.NET estão na 8.0.31 e o EF na 8.0.34. Não é uma falha, mas atualizações de segurança precisam ser acompanhadas de forma uniforme. | `*.csproj` |

### 1.3 Achados de arquitetura e manutenção

| # | Achado | Impacto |
|---|---|---|
| A1 | Exceções de negócio ficam em `Application/Services/Exceptions.cs`. Não há hierarquia nem exceções de domínio. | O handler global não tem como diferenciar os tipos de erro. |
| A2 | O domínio é anêmico: todas as regras (nota de 1 a 5, "Outros" exige descrição, atualizar `FormsRespondido`) estão nos serviços. | A mesma regra pode ser reimplementada de forma diferente em outro serviço. |
| A3 | Os serviços chamam `DateTime.UtcNow` direto. | Os testes não controlam o tempo (prazo de formulário, expiração de token). |
| A4 | Não existe projeto de testes. | Nada impede uma regressão de regra ou de segurança. |
| A5 | O nome da pasta `interfaces` foge do padrão PascalCase, e há nomes ambíguos (`Forms`, `Perletivo`). | Pequeno atrito de leitura. |
| A6 | Modelagem: `Pessoa.Idade` desatualiza com o tempo, `FormsRespondido` duplica `Respostas.Any()`, e um egresso só pode ter uma turma. | Dados incoerentes com o tempo. |

**Conclusão do diagnóstico:** a estrutura de camadas está correta e **não precisa ser trocada**. O que falta é a **camada de segurança inteira** (autenticação, autorização, escopo de dados, proteção de dados sensíveis, auditoria), além de padronizar exceções e criar testes.

---

## 2. Características que guiam a escolha

A arquitetura deve ser escolhida por estas características do projeto, e não por popularidade:

| Característica | Valor real | Consequência |
|---|---|---|
| Domínio | Moderado: cadastro acadêmico, campanhas, respostas e indicadores | Não justifica DDD tático completo nem *event sourcing* |
| Usuários internos | Dezenas (coordenadores, CPA, gestão, TI) | Não há escala que exija distribuição |
| Usuários externos | Milhares de egressos, que só respondem formulários | Precisam de um ponto de entrada mínimo, isolado e fortemente protegido |
| Volume de dados | Milhares a dezenas de milhares de egressos por ano | Um SQL Server com índices atende por muitos anos |
| Sensibilidade | **Alta**: dados pessoais e sensíveis (raça, saúde) de ex-alunos | **Segurança e LGPD são o principal fator de decisão** |
| Integrações | Microsoft/Google Forms, sistema acadêmico (importação), e-mail | Precisam de adaptadores isolados |
| Equipe | Pequena, no contexto de uma IES | Pesa a favor de pouca cerimônia e de convenções claras |
| Leitura × escrita | Leitura analítica (indicadores) muito maior que escrita | Separar consultas de comandos, de forma leve |

---

## 3. Arquiteturas avaliadas

### 3.1 Monólito em camadas tradicional (N-Tier)

- **Como funciona:** Apresentação → Negócio → Dados, com cada camada chamando a de baixo. O negócio depende diretamente da camada de dados.
- **Benefícios:** é simples, todo mundo conhece e tem pouca estrutura inicial.
- **Desvantagens:** a regra de negócio fica acoplada ao ORM e ao banco. Testar exige banco, e trocar uma integração afeta o negócio.
- **Segurança:** é neutra. Não oferece um ponto natural para impor autorização ou escopo de dados, que acaba espalhado.
- **Complexidade:** baixa.
- **Indicada para:** CRUDs simples e de vida curta.
- **No Conexa:** seria um retrocesso, porque o projeto já inverteu a dependência (a Infra implementa o contrato da Application).

### 3.2 Clean Architecture

- **Como funciona:** círculos concêntricos (Domain → Application → Infrastructure/Presentation). As dependências apontam sempre para o centro. O centro define contratos e as bordas os implementam.
- **Benefícios:** as regras de negócio podem ser testadas sem banco nem HTTP. Integrações e banco ficam substituíveis, e o projeto tem fronteiras claras para revisão.
- **Desvantagens:** gera mais projetos e arquivos. Se aplicada de forma dogmática (um repositório por entidade, um caso de uso por classe, mapeadores para tudo), vira cerimônia sem ganho.
- **Segurança:** é **muito favorável**. Dá um ponto único (Application) para impor autorização por caso de uso e escopo de dados, evita que entidades com campos sensíveis cheguem à API (só DTOs saem) e concentra o acesso a dados num contrato auditável.
- **Complexidade:** média, ou baixa na versão pragmática.
- **Indicada para:** sistemas com regras e dados importantes, vida longa e integrações.
- **No Conexa:** **é a arquitetura que já está em uso.** A recomendação é consolidá-la de forma pragmática (seção 4).

### 3.3 Arquitetura Hexagonal (Ports & Adapters)

- **Como funciona:** o núcleo expõe *ports*, que são interfaces de entrada (casos de uso) e de saída (persistência, e-mail). *Adapters* fazem a ligação com HTTP, banco e filas.
- **Benefícios:** isolamento máximo, com integrações plugáveis.
- **Desvantagens:** na prática é a mesma ideia da Clean Architecture com outro vocabulário. Formalizar *ports* de entrada para cada caso de uso dobra a quantidade de interfaces.
- **Segurança:** os mesmos benefícios da Clean Architecture.
- **Complexidade:** média.
- **No Conexa:** não vale como arquitetura separada. **Vale o conceito de *adapter* nas integrações** (Forms, sistema acadêmico, e-mail). Ver a seção 8.

### 3.4 Vertical Slice Architecture

- **Como funciona:** organiza por funcionalidade (ex.: "RegistrarResposta") e não por camada técnica. Cada fatia contém requisição, validação, lógica e acesso a dados.
- **Benefícios:** alta coesão, porque tudo de uma funcionalidade fica num lugar. Mudanças ficam localizadas.
- **Desvantagens:** sem disciplina, a mesma regra se duplica entre fatias, e regras transversais (autorização, escopo) precisam de mecanismo próprio.
- **Segurança:** neutra. Depende de *pipeline behaviors* ou filtros para não esquecer a autorização em alguma fatia.
- **Complexidade:** baixa a média.
- **No Conexa:** **vale como forma de organização dentro da Application** (pastas por funcionalidade: `Egressos/`, `Forms/`, `Respostas/`, `Indicadores/`), mantendo as camadas. É a combinação recomendada.

### 3.5 Monólito Modular

- **Como funciona:** um único deploy, dividido em módulos com fronteiras explícitas (cada módulo tem sua API interna e seus dados), conversando por contratos.
- **Benefícios:** prepara uma eventual separação futura sem pagar o custo de sistema distribuído.
- **Desvantagens:** exige disciplina de fronteiras, e o ganho só aparece quando há vários subdomínios grandes.
- **Segurança:** isola dados por módulo.
- **Complexidade:** média.
- **No Conexa:** **ainda não.** Hoje existe praticamente um subdomínio. A organização por funcionalidade (3.4) deixa o caminho aberto (seção 11).

### 3.6 Microsserviços

- **Como funciona:** serviços implantados de forma independente, cada um com seu banco, comunicando por HTTP ou mensageria.
- **Benefícios:** escala e deploy independentes, e autonomia entre equipes.
- **Desvantagens:** consistência eventual, observabilidade distribuída, mais infraestrutura, mais superfície de ataque (cada serviço autentica e autoriza) e custo operacional alto.
- **Segurança:** **piora** no contexto atual. Há mais endpoints, mais credenciais entre serviços e mais pontos de vazamento.
- **Complexidade:** alta.
- **Indicada para:** várias equipes, domínios grandes e independentes, e cargas desiguais.
- **No Conexa:** **evitar.** Nenhuma das condições existe.

### 3.7 CQRS e Event-Driven

Avaliados como padrões na seção 8. Em resumo: **CQRS leve sim**, que é separar consultas analíticas de comandos no mesmo banco. **Arquitetura orientada a eventos, não** por enquanto.

### 3.8 Quadro comparativo

| Arquitetura | Segurança | Manutenção | Escalabilidade | Complexidade | Veredito para o Conexa |
|---|---|---|---|---|---|
| N-Tier | ● ○ ○ | ● ○ ○ | ● ● ○ | baixa | Não |
| **Clean Architecture (pragmática)** | ● ● ● | ● ● ● | ● ● ○ | média-baixa | **Principal** |
| Hexagonal | ● ● ● | ● ● ○ | ● ● ○ | média | Só o conceito de *adapter* |
| **Vertical Slice (dentro das camadas)** | ● ● ○ | ● ● ● | ● ● ○ | baixa | **Complemento** |
| Monólito Modular | ● ● ● | ● ● ● | ● ● ● | média | Evolução futura |
| Microsserviços | ● ○ ○ | ● ○ ○ | ● ● ● | alta | Evitar |

---

## 4. Clean Architecture aplicada ao Conexa

### 4.1 Mapeamento das camadas para os projetos existentes

**Não é preciso renomear projetos.** O custo (namespaces, referências, histórico) não traz ganho técnico. Basta fixar o papel de cada um:

| Camada | Projeto | Contém | Pode depender de |
|---|---|---|---|
| Domain | `Conexa.Domain` | Entidades com invariantes, objetos de valor, enums, exceções de domínio | **nada** (nem EF, nem ASP.NET) |
| Application | `Conexa.Application` | Casos de uso por funcionalidade, DTOs, validadores, contratos (`IConexaDbContext`, `IUsuarioAtual`, `IEmailSender`...), exceções de aplicação | Domain (e EF Core, por decisão consciente; ver 4.3) |
| Infrastructure | `Conexa.Infra` | EF Core, configurações, migrations, interceptors de auditoria, criptografia, integrações externas, envio de e-mail | Application, Domain |
| Presentation | `Conexa.API` | Controllers, middlewares, políticas de autorização, rate limiting, ProblemDetails, Swagger | Application (DTOs/serviços) e CrossCutting |
| Composition root | `Conexa.CrossCutting` | Registro de DI | todos |

> **Regra de ouro:** a API nunca referencia `Conexa.Infra` diretamente (hoje isso já é verdade) e nunca devolve entidades. O Domain nunca referencia pacotes externos. Essas regras serão **verificadas por testes de arquitetura** (seção 10).

### 4.2 Domain: de anêmico para "rico na medida certa"

Hoje as invariantes estão nos serviços. A proposta é levar para as entidades **apenas as regras que precisam valer sempre**, qualquer que seja o caso de uso. Assim ninguém consegue criar uma `RespostaForms` inválida.

```csharp
// Conexa.Domain/Exceptions/DomainException.cs
namespace Conexa.Domain.Exceptions
{
    /// <summary>Violação de regra de negócio. A mensagem é segura para mostrar ao usuário.</summary>
    public abstract class DomainException(string mensagem) : Exception(mensagem);

    public sealed class RegraDeNegocioException(string mensagem) : DomainException(mensagem);
}
```

```csharp
// Conexa.Domain/ValueObjects/Nota.cs
namespace Conexa.Domain.ValueObjects
{
    /// <summary>Avaliação de 1 a 5. Impossível existir fora do intervalo.</summary>
    public readonly record struct Nota
    {
        public int Valor { get; }

        public Nota(int valor)
        {
            if (valor is < 1 or > 5)
                throw new RegraDeNegocioException("As notas devem estar entre 1 e 5.");
            Valor = valor;
        }
    }
}
```

```csharp
// Conexa.Domain/RespostaForms.cs (trecho)
public class RespostaForms
{
    // Construtor protegido para o EF; criação só pela fábrica estática.
    protected RespostaForms() { }

    public static RespostaForms Criar(
        int idForms, Pessoa pessoa, MotivoDesligamentoEnum motivo,
        IEnumerable<MotivoDesligamentoEnum> secundarios, string? detalhe, DateTime agora)
    {
        if (motivo == MotivoDesligamentoEnum.Outros && string.IsNullOrWhiteSpace(detalhe))
            throw new RegraDeNegocioException("Descreva o motivo quando a opção for \"Outros\".");

        var resposta = new RespostaForms
        {
            IdForms = idForms,
            IdPessoa = pessoa.IdPessoa,
            DataResposta = agora,
            MotivoPrincipal = motivo,
            DetalheMotivo = detalhe?.Trim()
        };
        foreach (var m in secundarios.Where(m => m != motivo).Distinct())
            resposta.MotivosSecundarios.Add(new RespostaMotivoSecundario { Motivo = m });

        pessoa.MarcarComoRespondido(agora); // a regra fica num lugar só
        return resposta;
    }
}
```

**Por que não ir além:** setters privados em todas as propriedades, agregados formais e eventos de domínio não se pagam num domínio deste tamanho. A recomendação é proteger **as invariantes**, não blindar cada propriedade.

### 4.3 A dependência Application → EF Core

`IConexaDbContext` expõe `DbSet<T>`, então a Application conhece o EF Core. Há duas opções:

| Opção | Prós | Contras |
|---|---|---|
| **A. Manter `DbSet<T>` na interface** (atual) | LINQ completo, `Include` e projeções eficientes nos casos de uso. Menos código. | A Application depende do pacote EF Core (não do provider SQL Server). |
| B. Repositórios por agregado no Domain/Application | Application 100% livre de EF | Cada consulta nova exige um método novo no repositório. Duplica o que o EF já faz e tende a gerar "repositórios genéricos" que vazam `IQueryable` de qualquer jeito. |

**Recomendação: manter a opção A.** O que precisa ficar isolado é o **provider** (SQL Server) e os detalhes de infraestrutura, e isso já está garantido: a Application não referencia `Microsoft.EntityFrameworkCore.SqlServer`. O **Domain** continua totalmente livre de EF. Se no futuro houver uma segunda fonte de dados (ex.: data warehouse para indicadores), cria-se uma interface específica de leitura (seção 8, CQRS leve), sem reescrever o resto.

---

## 5. Interfaces, inversão e injeção de dependência

### 5.1 Quando criar uma interface

Crie uma interface **quando ela isola algo que muda ou que precisa ser substituído em teste**:

| Crie interface | Não crie interface |
|---|---|
| Acesso a dados (`IConexaDbContext`) | Serviços de aplicação com uma única implementação e sem variação (`FormsService`). O controller pode depender da classe concreta. |
| Serviços externos: e-mail, armazenamento, Forms, sistema acadêmico | DTOs e entidades |
| Coisas "do ambiente": usuário logado, relógio, gerador de tokens, criptografia | Helpers puros (`IndicadoresHelper`) |
| Pontos com várias implementações (estratégias de importação) | "Para o caso de um dia precisar" |

> **Por que os serviços de aplicação não precisam de interface:** o teste de um caso de uso substitui as **dependências** dele (banco, e-mail, relógio), não o caso de uso em si. Criar `IFormsService` para cada serviço dobra os arquivos sem ganho. Se surgir uma segunda implementação, extrair a interface é uma refatoração automática na IDE.

### 5.2 Onde fica cada coisa (DIP na prática)

A **interface fica com quem a usa (Application)**, e a **implementação com quem conhece a tecnologia (Infra)**. Exemplos:

```csharp
// Conexa.Application/Common/Interfaces/IUsuarioAtual.cs
namespace Conexa.Application.Common.Interfaces
{
    /// <summary>Quem está executando o caso de uso. Não sabe nada de HTTP, JWT ou cookies.</summary>
    public interface IUsuarioAtual
    {
        string? IdUsuario { get; }
        bool PossuiPermissao(string permissao);

        /// <summary>Cursos que o usuário pode ver. Nulo = todos (gestão institucional).</summary>
        IReadOnlySet<int>? CursosPermitidos { get; }
    }
}
```

```csharp
// Conexa.API/Security/UsuarioAtualHttp.cs: a implementação está na borda, pois depende de HttpContext
namespace Conexa.API.Security
{
    public class UsuarioAtualHttp(IHttpContextAccessor accessor) : IUsuarioAtual
    {
        private ClaimsPrincipal? Usuario => accessor.HttpContext?.User;

        public string? IdUsuario => Usuario?.FindFirstValue(ClaimTypes.NameIdentifier);

        public bool PossuiPermissao(string permissao) =>
            Usuario?.HasClaim(Permissoes.TipoClaim, permissao) == true;

        public IReadOnlySet<int>? CursosPermitidos
        {
            get
            {
                if (PossuiPermissao(Permissoes.TodosOsCursos)) return null;
                return Usuario?.FindAll("curso").Select(c => int.Parse(c.Value)).ToHashSet()
                       ?? new HashSet<int>(); // sem claim = nenhum curso (falha fechada)
            }
        }
    }
}
```

```csharp
// Conexa.Application/Common/Interfaces/IEmailSender.cs
public interface IEmailSender
{
    Task EnviarAsync(string destinatario, string assunto, string corpoHtml, CancellationToken ct);
}

// Conexa.Infra/Integrations/Email/SmtpEmailSender.cs: só a Infra conhece SMTP/SendGrid/Graph
public class SmtpEmailSender(IOptions<SmtpOptions> options, ILogger<SmtpEmailSender> logger) : IEmailSender { ... }
```

```csharp
// Relógio: o .NET 8 já traz TimeProvider. Não é preciso criar IRelogio.
public class FormsService(IConexaDbContext db, TimeProvider relogio, IUsuarioAtual usuario) { ... }
// Nos testes: new FakeTimeProvider(new DateTimeOffset(2026, 12, 1, 0, 0, 0, TimeSpan.Zero))
```

### 5.3 Registro na injeção de dependência

O composition root continua em `Conexa.CrossCutting`. A sugestão é dividir por camada, para que cada projeto registre o que é seu:

```csharp
// Conexa.CrossCutting/DependencyInjection.cs
public static IServiceCollection AddConexa(this IServiceCollection services, IConfiguration config) =>
    services
        .AddConexaApplication()          // serviços de caso de uso e validadores
        .AddConexaInfra(config);         // DbContext, e-mail, criptografia, integrações

// Conexa.Infra/DependencyInjection.cs
public static IServiceCollection AddConexaInfra(this IServiceCollection services, IConfiguration config)
{
    services.AddDbContext<ConexaDbContext>((sp, o) => o
        .UseSqlServer(config.GetConnectionString("Conexa"))
        .AddInterceptors(sp.GetRequiredService<AuditoriaInterceptor>()));
    services.AddScoped<IConexaDbContext>(sp => sp.GetRequiredService<ConexaDbContext>());
    services.AddScoped<AuditoriaInterceptor>();
    services.AddSingleton(TimeProvider.System);
    services.AddScoped<IEmailSender, SmtpEmailSender>();
    services.AddOptions<SmtpOptions>().Bind(config.GetSection("Smtp")).ValidateOnStart();
    return services;
}
```

**Tempo de vida:**

| Serviço | Tempo de vida | Motivo |
|---|---|---|
| `DbContext` / `IConexaDbContext` | Scoped | Não é thread-safe e acumula estado por requisição |
| Serviços de caso de uso | Scoped | Dependem do contexto |
| `IUsuarioAtual` | Scoped | Representa o usuário de uma requisição |
| `TimeProvider`, `IDataProtectionProvider`, clientes HTTP | Singleton (`IHttpClientFactory`) | Sem estado por requisição |

Ative `ValidateScopes` e `ValidateOnBuild` em Development. Assim um Singleton que capture um Scoped falha já na inicialização.

### 5.4 Como manter a regra de negócio livre de frameworks

1. **O Domain não referencia nenhum pacote.** Um teste de arquitetura garante isso.
2. **As regras recebem dados, não infraestrutura.** `RespostaForms.Criar(..., DateTime agora)` recebe a data pronta e não chama o relógio.
3. **Coisas do ambiente entram por interface:** usuário, tempo, e-mail, tokens e criptografia.
4. **A Application não conhece HTTP:** nada de `HttpContext`, `IActionResult` ou status code nos serviços. O serviço lança `NaoEncontradoException`, e a borda decide que isso vira 404.
5. **As integrações traduzem para DTOs internos.** O formato do Microsoft Forms nunca entra na Application (ver *Adapter*, seção 8).

---

## 6. Segurança (Security by Design)

### 6.1 Modelo de ameaças resumido

| Ativo | Quem pode atacar | Ameaça principal |
|---|---|---|
| Dados pessoais e sensíveis dos egressos | Internet (sem login), usuário interno curioso, integração comprometida | Vazamento, consulta indevida, reidentificação por indicadores |
| Respostas dos formulários | Terceiros que conhecem matrículas | Personificação e poluição dos dados (respostas falsas distorcem indicadores) |
| Credenciais (banco, SMTP, API keys) | Repositório Git, logs, mensagens de erro | Exposição de secrets |
| Disponibilidade | Bots | Força bruta no endpoint de resposta, importações gigantes |

Há **duas superfícies** completamente diferentes, que devem ser tratadas separadamente:

1. **Área administrativa:** usuários internos autenticados, acesso a dados pessoais e indicadores.
2. **Área pública de resposta:** egressos sem conta, que só podem **enviar a própria resposta** e não consultam nada.

### 6.2 Autenticação

| Opção | Quando usar | Avaliação |
|---|---|---|
| **SSO institucional via OpenID Connect (Microsoft Entra ID / Google Workspace)** | A IES já tem Microsoft 365 ou Google Workspace para os funcionários (o caso mais comum) | **Recomendada.** A aplicação **não armazena senhas**. MFA, bloqueio de conta e desligamento de funcionários ficam centralizados no provedor da instituição. Em .NET: `Microsoft.Identity.Web`. |
| ASP.NET Core Identity (contas locais) | Não há provedor institucional | Aceitável. O hash de senha usa PBKDF2 com SHA-512 e 100.000 iterações (padrão desde o .NET 7), com bloqueio de conta e MFA via TOTP. Exige cuidar de recuperação de senha e política de senhas. |
| JWT emitido pela própria API, com usuário e senha próprios | — | **Evitar.** Reimplementa o que Identity e OIDC já resolvem, e costuma errar na rotação de chaves, revogação e armazenamento. |

**Tokens e sessão:**
- **Front-end web (SPA) do mesmo domínio:** prefira **cookie de sessão** `HttpOnly`, `Secure` e `SameSite=Strict` (ou o padrão *BFF*: o back-end guarda os tokens OIDC e o navegador só vê o cookie). Assim o JavaScript nunca lê o token, e um eventual XSS não consegue roubá-lo.
- **API consumida por outro sistema:** *bearer token* (JWT do Entra ID) com validação de `issuer`, `audience`, assinatura e expiração (o `JwtBearer` faz isso). Use tempo de vida curto (minutos) com *refresh token* rotativo.
- **Nunca** guarde token em `localStorage`, nunca coloque token em URL e nunca registre token em log.

```csharp
// Conexa.API/Configurations/AutenticacaoConfig.cs: exemplo com Entra ID
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApi(builder.Configuration.GetSection("AzureAd"));
```

### 6.3 Autorização: RBAC com permissões e negação por padrão

**Negação por padrão (*deny by default*):** todo endpoint exige autenticação, a menos que seja marcado explicitamente como público. Isso inverte o risco: esquecer o atributo gera um endpoint **fechado**, não aberto.

```csharp
builder.Services.AddAuthorization(o =>
{
    // Qualquer endpoint sem [AllowAnonymous] exige usuário autenticado.
    o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();

    foreach (var permissao in Permissoes.Todas)
        o.AddPolicy(permissao, p => p.RequireClaim(Permissoes.TipoClaim, permissao));
});
```

**Papéis (*roles*) são pacotes de permissões.** O código verifica **permissões**, nunca nomes de papel. Assim, criar um papel novo não exige mudar código.

```csharp
// Conexa.Application/Common/Security/Permissoes.cs
public static class Permissoes
{
    public const string TipoClaim = "permissao";

    public const string IndicadoresLer        = "indicadores.ler";          // agregados anonimizados
    public const string EgressosLer           = "egressos.ler";             // nome, curso, situação
    public const string EgressosLerContato    = "egressos.ler-contato";     // e-mail, telefone
    public const string EgressosLerSensivel   = "egressos.ler-sensivel";    // cor/raça, deficiência
    public const string EgressosImportar      = "egressos.importar";
    public const string FormsGerenciar        = "forms.gerenciar";
    public const string RespostasLerDetalhe   = "respostas.ler-detalhe";    // resposta individual
    public const string UsuariosGerenciar     = "usuarios.gerenciar";
    public const string TodosOsCursos         = "escopo.todos-cursos";

    public static readonly string[] Todas = [ /* todas as acima */ ];
}
```

| Permissão | Administrador | Gestão (CPA/Reitoria) | Coordenador de curso | Analista | Secretaria (envio) |
|---|:-:|:-:|:-:|:-:|:-:|
| `indicadores.ler` | ✔ | ✔ | ✔ (só seus cursos) | ✔ | |
| `egressos.ler` | ✔ | ✔ | ✔ (só seus cursos) | | ✔ |
| `egressos.ler-contato` | ✔ | | | | ✔ |
| `egressos.ler-sensivel` | | ✔ (se houver base legal) | | | |
| `egressos.importar` | ✔ | | | | ✔ |
| `forms.gerenciar` | ✔ | ✔ | | | ✔ |
| `respostas.ler-detalhe` | | ✔ | ✔ (só seus cursos) | | |
| `usuarios.gerenciar` | ✔ | | | | |
| `escopo.todos-cursos` | ✔ | ✔ | | ✔ | ✔ |

Observe que o **Administrador (TI) não lê dados sensíveis**. Quem administra o sistema não precisa ver raça ou deficiência de ninguém. Isso é o **menor privilégio** aplicado às pessoas.

Os papéis e permissões podem vir de grupos do Entra ID (mapeados para claims) ou de uma tabela própria `UsuarioPerfil`, que mapeia o usuário para um perfil e para os cursos que ele pode ver.

**A autorização deve ser verificada em duas camadas:**
1. **Controller:** `[Authorize(Policy = Permissoes.EgressosLer)]`, a barreira grossa.
2. **Caso de uso:** escopo de dados e campos sensíveis, a barreira fina (seção 6.4).

### 6.4 Isolamento de dados (escopo por curso/unidade)

O Conexa não é multi-instituição (*multi-tenant*). O isolamento necessário é **entre cursos e unidades**: um coordenador de Direito em Barra do Piraí não pode ver egressos de Administração em Volta Redonda.

**Recomendação: filtro global de consulta no EF Core, que falha fechado.** Todas as consultas a `Pessoa` (e, por navegação, a respostas) recebem o filtro automaticamente. Uma consulta nova escrita sem pensar em escopo **já nasce protegida**.

```csharp
// Conexa.Infra/Persistence/ConexaDbContext.cs
public class ConexaDbContext(DbContextOptions<ConexaDbContext> options, IUsuarioAtual usuario)
    : DbContext(options), IConexaDbContext
{
    // Avaliado a cada consulta, para a instância de contexto da requisição atual.
    private IReadOnlySet<int>? CursosPermitidos => usuario.CursosPermitidos;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ConexaDbContext).Assembly);

        modelBuilder.Entity<Pessoa>().HasQueryFilter(p =>
            CursosPermitidos == null || CursosPermitidos.Contains(p.Turma.IdCurso));
        modelBuilder.Entity<RespostaForms>().HasQueryFilter(r =>
            CursosPermitidos == null || CursosPermitidos.Contains(r.Pessoa.Turma.IdCurso));
    }
}
```

Regras complementares:
- `IgnoreQueryFilters()` só pode aparecer em casos de uso de sistema (ex.: importação, job de anonimização) e **revisado em code review**. Pode ser monitorado por um teste que procura o uso no código.
- **Teste de isolamento obrigatório** (seção 10): coordenador do curso A consulta egressos, respostas, indicadores e pendentes, e nunca recebe nada do curso B.
- Na área pública de resposta, o isolamento é ainda mais simples: o egresso só toca **a própria resposta**, identificado pelo token do convite (6.5).

### 6.5 Área pública: convite com token (resolve S2 e S4)

Em vez de identificar o egresso pela matrícula, cada envio gera um **convite individual** com um token aleatório:

1. Ao disparar o formulário, a aplicação cria um `ConviteForms (IdForms, IdPessoa, TokenHash, ExpiraEm, UsadoEm)` para cada egresso.
2. O token é gerado com `RandomNumberGenerator.GetBytes(32)` (256 bits). **Só o hash SHA-256 é gravado no banco.** Se o banco vazar, os tokens não servem.
3. O link enviado por e-mail é `https://egressos.instituicao.edu.br/responder/{token}`. O token aparece **só na URL do convite**, nunca em log, e a página de resposta usa `Referrer-Policy: no-referrer`.
4. Ao responder, a API calcula o hash do token, encontra o convite e verifica se não expirou e se não foi usado. **O egresso é deduzido do convite, e não informado pelo cliente.** Isso elimina a personificação.
5. Para token inválido, expirado ou usado, a resposta é **sempre a mesma mensagem genérica** ("Convite inválido ou expirado"). Isso elimina a enumeração.

```csharp
// Conexa.Infra/Security/GeradorTokenConvite.cs
public class GeradorTokenConvite : IGeradorTokenConvite
{
    public (string tokenParaEnvio, byte[] hashParaBanco) Gerar()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return (WebEncoders.Base64UrlEncode(bytes), SHA256.HashData(bytes));
    }

    public byte[] Hash(string token) => SHA256.HashData(WebEncoders.Base64UrlDecode(token));
}
```

**E o Microsoft/Google Forms?** O formulário externo não sabe validar o token. Há duas opções:
- **(Recomendado)** Uma página de resposta própria e simples (o formulário tem cerca de 12 campos), servida pela própria aplicação. O controle de segurança e de LGPD (consentimento, minimização) fica todo dentro do sistema.
- Manter o Forms externo. O token vai num campo oculto pré-preenchido (o Google Forms suporta link pré-preenchido). A automação (Apps Script ou Power Automate) chama a API com uma **credencial de integração** (6.11). Nesse caso a API **ainda valida o token**, e a credencial de integração só autoriza o canal.

### 6.6 Menor privilégio em todas as camadas

| Onde | Como aplicar |
|---|---|
| Pessoas | Matriz de permissões acima: cada perfil só vê o que precisa. TI não lê dados sensíveis. |
| Endpoints | Negação por padrão. Cada endpoint declara a permissão mínima. |
| DTOs | **Um DTO por necessidade.** `EgressoResumoDto` (sem contato e sem dados sensíveis) para listas. `EgressoContatoDto` para envio. Dados sensíveis só em DTO específico, exigindo `egressos.ler-sensivel`. Hoje o `EgressoDto` devolve tudo para todos. |
| Banco | **Dois logins SQL.** `conexa_app` (só `SELECT/INSERT/UPDATE/DELETE` no schema da aplicação, sem DDL) usado pela API. `conexa_migracao` (DDL) usado só pelo pipeline de deploy para aplicar migrations. Nunca use `sa` ou `db_owner` na aplicação. |
| Integração | A credencial do Power Automate/Apps Script só pode chamar `POST` de resposta. |
| Infra | A API roda com usuário de sistema sem privilégios. O SQL Server não fica exposto na internet. |

### 6.7 Proteção de dados sensíveis e LGPD

**Classificação dos dados do Conexa:**

| Classe | Campos | Tratamento |
|---|---|---|
| **Sensível** (LGPD, art. 5º, II) | `Cor`, `NecessidadeEspecial`, motivo "Problemas de saúde", textos livres (`DetalheMotivo`, `Sugestoes`, que podem conter qualquer coisa) | Criptografia em nível de coluna, acesso só com `egressos.ler-sensivel` ou `respostas.ler-detalhe`, nunca em log, só em agregados com supressão |
| **Pessoal** | Nome, e-mail, telefone, matrícula, idade, sexo | Acesso por permissão, mascaramento em log, minimização nos DTOs |
| **Agregado anonimizado** | Indicadores com grupos ≥ k | Pode ser lido por `indicadores.ler` |

**Criptografia em trânsito:**
- HTTPS obrigatório com TLS 1.2 ou superior, `UseHttpsRedirection()` (já existe) e **`UseHsts()` fora de Development**.
- Conexão com o banco com `Encrypt=True` e certificado válido. `TrustServerCertificate=True` só em desenvolvimento local.

**Criptografia em repouso (em camadas):**
1. **TDE (Transparent Data Encryption)** no SQL Server: cifra os arquivos do banco e os backups. Protege contra roubo de disco ou de backup, sem mudar o código.
2. **Backups com criptografia** (`WITH ENCRYPTION`), com o certificado guardado fora do servidor.
3. **Criptografia de coluna para os campos sensíveis.** Duas opções:
   - **Always Encrypted** (SQL Server): a chave nunca chega ao servidor de banco, então nem o DBA lê os dados. Limitação: não é possível filtrar ou agrupar no SQL pelos campos com criptografia aleatória.
   - **Na aplicação, via `ValueConverter` do EF + ASP.NET Core Data Protection**, com a chave protegida num cofre. É mais simples de adotar.

   Nos dois casos, agregações por esses campos (ex.: indicador de evasão por cor/raça, se a instituição quiser) são feitas **em memória, depois de decifrar**, só no caso de uso autorizado.

```csharp
// Conexa.Infra/Persistence/Converters/ProtecaoConverter.cs: exemplo para texto livre
public class ProtecaoConverter(IDataProtector protector) : ValueConverter<string?, string?>(
    v => v == null ? null : protector.Protect(v),
    v => v == null ? null : protector.Unprotect(v));

// Na configuração:
e.Property(r => r.Sugestoes).HasConversion(new ProtecaoConverter(protector)).HasMaxLength(4000);
```

**Proteção contra reidentificação nos indicadores (resolve S5):** todo indicador com quebra por grupo aplica **supressão de células pequenas**. Se um grupo tiver menos de *k* respondentes (sugestão: k = 5), o valor sai como "< 5" ou o grupo entra em "Outros". Isso vale principalmente para motivos sensíveis ("Problemas de saúde") e para filtros combinados (curso + período).

```csharp
// Conexa.Application/Indicadores/Anonimizacao.cs (pressupõe uma propriedade bool Suprimido em ContagemDto)
public static class Anonimizacao
{
    public const int TamanhoMinimoGrupo = 5;

    public static List<ContagemDto> Suprimir(List<ContagemDto> itens) =>
        itens.Select(i => i.Quantidade < TamanhoMinimoGrupo
                ? i with { Quantidade = 0, Percentual = 0, Suprimido = true }
                : i)
             .ToList();
}
```

**Obrigações da LGPD que afetam o sistema** (a base legal deve ser definida com o encarregado/DPO da instituição):
- **Consentimento e transparência:** o formulário informa a finalidade, a base legal, quem acessa e por quanto tempo. O aceite fica registrado no convite ou na resposta.
- **Minimização:** só coletar o que gera indicador útil. Avaliar se `Cor` e `NecessidadeEspecial` precisam ficar no Conexa ou podem ser consultados só de forma agregada no sistema acadêmico.
- **Direitos do titular (art. 18):** caso de uso para **exportar** os dados de um egresso e para **anonimizar** (troca nome, e-mail e telefone por valores nulos ou hash, mantendo as respostas para estatística).
- **Retenção:** prazo definido (ex.: 5 anos). Um job periódico anonimiza o que passar do prazo.
- **Incidentes (art. 48):** os logs de auditoria (6.10) permitem dizer *quais* dados e *de quem* foram afetados.
- **Ambientes:** **dados de produção nunca vão para desenvolvimento ou testes.** Use dados sintéticos (como no teste de fluxo já feito) ou uma cópia anonimizada.

### 6.8 Senhas, credenciais e secrets

| Ambiente | Onde ficam os secrets |
|---|---|
| Desenvolvimento | **User Secrets** do .NET (`dotnet user-secrets set "ConnectionStrings:Conexa" "..."`), fora do repositório |
| Produção | **Variáveis de ambiente** injetadas pelo servidor, ou, de preferência, **cofre** (Azure Key Vault, AWS Secrets Manager, HashiCorp Vault) lido na inicialização. Com Azure, use **Managed Identity** para o banco: a connection string nem tem senha. |
| CI/CD | Secrets do GitHub Actions, com escopo por ambiente |

Regras:
- O `appsettings.json` versionado **só tem valores não secretos**. A connection string dele aponta para o ambiente local.
- Ative o **secret scanning** e o *push protection* do GitHub no repositório.
- Faça rotação periódica: credencial SMTP, API key de integração, chaves do Data Protection (o .NET rotaciona automaticamente a cada 90 dias se as chaves forem persistidas).
- **Data Protection** em produção: persista as chaves num local compartilhado e protegido (`PersistKeysToDbContext` ou blob + Key Vault). Sem isso, com mais de uma instância ou após reinício, cookies e dados cifrados deixam de ser lidos.
- Valide a configuração na inicialização (`ValidateOnStart`): a aplicação não sobe com secret faltando.

### 6.9 Prevenção de vulnerabilidades comuns (OWASP)

| Vulnerabilidade | Situação no Conexa | Medida |
|---|---|---|
| **SQL Injection** | Protegido: EF parametriza todo LINQ | **Regra de código:** proibido `FromSqlRaw`/`ExecuteSqlRaw` com interpolação ou concatenação. Se precisar de SQL, use `FromSql($"...")` / `ExecuteSql($"...")`, que parametrizam a interpolação. Um analisador ou revisão bloqueia o resto. |
| **XSS** | A API devolve JSON, mas `Sugestoes`/`DetalheMotivo` são texto livre de terceiros | Armazenar como veio, **codificar na saída**: o front-end usa framework que escapa por padrão (React, Angular, Blazor) e nunca usa `innerHTML`/`dangerouslySetInnerHTML` com esses campos. E-mails enviados usam template com *encoding*. Cabeçalhos: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`. |
| **CSV/Formula Injection** | Relatórios exportados para Excel terão texto livre de egressos | Na exportação, prefixar com `'` qualquer célula que comece com `=`, `+`, `-`, `@`, tab ou CR |
| **CSRF** | Só se aplica com autenticação por cookie | Com cookie: `SameSite=Strict` + antiforgery (`AddAntiforgery` / `[ValidateAntiForgeryToken]` ou header `X-XSRF-TOKEN`). Com bearer token no header, não se aplica. |
| **Mass assignment / overposting** | Protegido: entrada só por DTOs específicos | Manter. Nunca fazer *bind* direto em entidade. |
| **IDOR (acesso a objeto de outro)** | Existe hoje: `GET /api/forms/{id}/respostas` não verifica escopo | Filtro global de escopo (6.4) + teste de isolamento |
| **Enumeração** | Existe hoje (S4) | Convite por token, mensagens genéricas, rate limiting |
| **Força bruta / DoS** | Sem limite (S7, S9) | Rate limiting nativo do .NET 8, limite de tamanho de corpo, paginação obrigatória em listagens |
| **Componentes vulneráveis** | — | Dependabot e `dotnet list package --vulnerable` no CI |
| **Configuração insegura** | Swagger só em dev (ok), sem HSTS | HSTS, `AllowedHosts` com o domínio real, cabeçalhos de segurança, CORS só com as origens do front-end |

```csharp
// Rate limiting (nativo do ASP.NET Core 8, sem pacote extra)
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddFixedWindowLimiter("publico", l => { l.PermitLimit = 10; l.Window = TimeSpan.FromMinutes(1); });
    o.AddFixedWindowLimiter("interno", l => { l.PermitLimit = 300; l.Window = TimeSpan.FromMinutes(1); });
});
app.UseRateLimiter();

// No controller público:
[AllowAnonymous, EnableRateLimiting("publico"), RequestSizeLimit(16 * 1024)]
[HttpPost("convites/{token}/resposta")]
public async Task<IActionResult> Responder(string token, ResponderConviteDto dto, CancellationToken ct) { ... }
```

### 6.10 Validação e sanitização de entrada

Há **três níveis**, cada um com um papel:

| Nível | Onde | O que valida | Exemplo |
|---|---|---|---|
| 1. Formato | Borda (DTO + `[ApiController]`) | Tipo, obrigatoriedade, tamanho máximo, formato de e-mail, enum válido | `[Required, MaxLength(200)]`, `[EmailAddress]` |
| 2. Regras de aplicação | Validador do caso de uso | Regras que dependem de contexto ou banco: formulário ativo, curso existe, lote de importação ≤ 5.000 linhas | `FluentValidation` ou método `Validar()` |
| 3. Invariantes | Entidade / objeto de valor | O que **nunca** pode ser violado | `Nota`, `RespostaForms.Criar` |

- **Sanitizar ≠ validar.** Para texto livre, a regra é **limitar o tamanho, normalizar (`Trim`) e codificar na saída**. Não "limpe HTML" na entrada: isso costuma corromper o dado e dá falsa sensação de segurança.
- **Enums vindos de JSON:** `JsonStringEnumConverter` aceita números fora do enum. Por isso o `Enum.IsDefined` dos serviços é necessário e precisa ser mantido (ou ir para o validador).
- **Lista branca, não lista negra:** valide o que é permitido (enum, intervalo, regex de matrícula), não tente bloquear "caracteres perigosos".

**Biblioteca de validação:** `DataAnnotations` atende o nível 1 sem dependência extra. Para o nível 2, o **FluentValidation** (licença Apache 2.0) deixa as regras testáveis e separadas do serviço. Recomendo adotá-lo **quando** os validadores começarem a crescer. Não é obrigatório no primeiro passo.

### 6.11 Proteção de endpoints e APIs

- **Negação por padrão** (6.3) e uma política nomeada por endpoint.
- **Integrações** (Power Automate, Apps Script, sistema acadêmico) usam um esquema próprio de autenticação, `ApiKey`, com:
  - chave aleatória de 256 bits, guardada **como hash** no banco ou no cofre, com identificação do cliente e permissões próprias;
  - de preferência, **assinatura HMAC** do corpo + timestamp no header (`X-Conexa-Assinatura`), o que impede reutilizar uma requisição capturada;
  - rate limiting próprio e, se possível, lista de IPs permitidos.
- **Paginação obrigatória** em todas as listagens (`?pagina=1&tamanho=50`, com teto de 200), para evitar despejar toda a base numa requisição.
- **Swagger** só em Development, como já é feito. Se for preciso em homologação, proteja com autenticação.
- **CORS** só com a origem exata do front-end. Nunca `AllowAnyOrigin` junto com credenciais.
- **Cabeçalhos de segurança** num middleware simples: `X-Content-Type-Options`, `Referrer-Policy`, `Content-Security-Policy` (para as páginas servidas) e `Permissions-Policy`.

### 6.12 Logs e auditoria sem expor dados sensíveis

Há **dois tipos de registro**, com finalidades diferentes:

| | Log técnico | Trilha de auditoria |
|---|---|---|
| Para quê | Diagnosticar falhas | Responder "quem acessou ou alterou o quê e quando" (LGPD, segurança) |
| Onde | `ILogger` → console JSON → agregador (Seq, Elastic, Application Insights) | **Tabela própria** `Auditoria` no banco (ou armazenamento imutável), com retenção definida |
| Conteúdo | Nível, mensagem, `TraceId`, rota, duração, **IDs** (nunca dados pessoais) | `IdUsuario`, ação (`EgressoConsultado`, `RespostaExportada`, `EgressoAnonimizado`), entidade e ID, data, IP, `TraceId` |
| Quem lê | Equipe técnica | Encarregado (DPO) e gestão de segurança |

Regras para logs técnicos:
- **Registre identificadores, não dados:** `IdPessoa=123`, nunca nome, e-mail, matrícula ou conteúdo de resposta.
- **Nunca registre:** corpo de requisição ou resposta, headers `Authorization`/`Cookie`, tokens de convite, connection strings ou exceções de banco com parâmetros (`EnableSensitiveDataLogging` **só** em desenvolvimento).
- **Use templates estruturados:** `logger.LogInformation("Resposta registrada {IdResposta} no formulário {IdForms}", ...)`, nunca interpolação de string. Isso permite busca e evita injeção de log.
- **Mascaramento como rede de segurança:** se for preciso registrar e-mail para suporte, registre `f***@dominio.edu.br`.

A auditoria de **alterações** pode ser automática com um `SaveChangesInterceptor` do EF Core, que registra entidade, ID, operação e usuário (sem os valores dos campos sensíveis). A auditoria de **leitura** de dados pessoais é explícita no caso de uso:

```csharp
// Dentro do caso de uso que devolve dados de contato
await auditoria.RegistrarAsync(AcaoAuditoria.ContatoEgressosConsultado, "Forms", idForms, ct);
```

### 6.13 Backup, recuperação e proteção de dados

| Item | Recomendação |
|---|---|
| Estratégia | SQL Server em *Full Recovery*: backup **completo semanal**, **diferencial diário** e **log a cada 15 min**. Isso define RPO (perda máxima) de 15 min. |
| Criptografia | Backups com `WITH ENCRYPTION` (AES-256), com o certificado guardado separadamente |
| Cópias | Regra 3-2-1: 3 cópias, 2 mídias, 1 fora do local ou em outra região/conta |
| Imutabilidade | Pelo menos uma cópia imutável (WORM / *immutable blob*), contra ransomware |
| **Teste de restauração** | **Mensal**, em ambiente isolado, cronometrado (RTO) e documentado. Backup não testado não conta como backup. |
| Retenção | Coerente com a política da LGPD. Backups antigos também precisam expirar, senão a anonimização não se completa. |
| Migrations | Aplicadas pelo pipeline com o login de migração, **depois** de um backup. Cada migration revisada (sem `DROP` acidental de coluna com dados). |

### 6.14 Tratamento seguro de erros

Detalhado na seção 7. Em resumo: o cliente recebe só `ProblemDetails` com mensagem segura e `traceId`. O detalhe técnico fica só no log, ligado pelo `traceId`.

---

## 7. Tratamento de exceções

### 7.1 Erros esperados × erros inesperados

| | Erro esperado (de negócio) | Erro inesperado (de sistema) |
|---|---|---|
| Exemplos | Nota fora de 1 a 5, formulário encerrado, resposta duplicada, curso inexistente, falta de permissão | Banco fora do ar, timeout, `NullReferenceException`, falha de deserialização, bug |
| Causa | Entrada ou estado previsto pelas regras | Defeito ou falha de infraestrutura |
| Mensagem ao cliente | **Específica e útil**: "Este formulário está encerrado." | **Genérica**: "Ocorreu um erro inesperado. Informe o código {traceId}." |
| Status HTTP | 400, 401, 403, 404, 409, 422 | 500, 503 |
| Log | `Information`/`Warning`, sem stack trace | `Error`, **com** stack trace (só no log) |
| Alerta | Não | Sim, se houver taxa anormal |

### 7.2 Hierarquia de exceções

```
Exception
├── DomainException                (Conexa.Domain/Exceptions)          → 422
│   └── RegraDeNegocioException       invariante violada
├── ApplicationException*          (Conexa.Application/Common/Exceptions)
│   ├── ValidacaoException            erros por campo                   → 400
│   ├── NaoEncontradoException        recurso inexistente ou fora do escopo → 404
│   ├── ConflitoException             duplicidade/estado concorrente    → 409
│   └── AcessoNegadoException         autenticado, sem permissão        → 403
└── (infraestrutura)               (Conexa.Infra)
    ├── DbUpdateException com violação de unicidade → traduzida para ConflitoException
    ├── IntegracaoIndisponivelException (e-mail/Forms fora do ar)       → 503
    └── qualquer outra                                                 → 500
```
\* Use outro nome (ex.: `ConexaApplicationException`) para não confundir com `System.ApplicationException`.

**401 e 403 de autenticação** são produzidos pelo próprio ASP.NET Core (falta de token ou falha de política). `AcessoNegadoException` serve para as verificações finas dentro do caso de uso (ex.: tentar ver dados sensíveis sem a permissão).

**Recurso fora do escopo devolve 404, não 403.** Para o coordenador do curso A, um egresso do curso B "não existe". Devolver 403 confirmaria que o registro existe (enumeração). Com o filtro global (6.4) isso acontece naturalmente.

```csharp
// Conexa.Application/Common/Exceptions/ValidacaoException.cs
public sealed class ValidacaoException(IDictionary<string, string[]> erros)
    : ConexaApplicationException("Um ou mais campos são inválidos.")
{
    public IDictionary<string, string[]> Erros { get; } = erros;
}
```

**Tradução na infraestrutura:** a corrida entre duas respostas simultâneas para o mesmo convite é barrada pelo índice único. A Infra converte isso numa exceção de negócio, e o detalhe do SQL nunca sobe:

```csharp
// Conexa.Infra/Persistence/ConexaDbContext.cs
public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
{
    try { return await base.SaveChangesAsync(ct); }
    catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
    {
        throw new ConflitoException("O registro já existe.");
    }
}
```

### 7.3 Handler global (substitui o middleware atual)

O ASP.NET Core 8 traz `IExceptionHandler` e `ProblemDetails` (RFC 9457) nativos. O `TratamentoErrosMiddleware` atual pode virar:

```csharp
// Conexa.API/Middlewares/GlobalExceptionHandler.cs
public sealed class GlobalExceptionHandler(
    IProblemDetailsService problemDetails, ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception ex, CancellationToken ct)
    {
        var (status, titulo, erros) = ex switch
        {
            ValidacaoException v      => (400, v.Message, v.Erros),
            NaoEncontradoException n  => (404, n.Message, null),
            ConflitoException c       => (409, c.Message, null),
            AcessoNegadoException     => (403, "Acesso negado.", null),
            DomainException d         => (422, d.Message, null),
            IntegracaoIndisponivelException => (503, "Serviço temporariamente indisponível.", null),
            _                         => (500, "Ocorreu um erro inesperado.", null)
        };

        if (status >= 500)
            logger.LogError(ex, "Erro não tratado em {Metodo} {Rota}", http.Request.Method, http.Request.Path);
        else
            logger.LogInformation("Requisição recusada {Status}: {Tipo}", status, ex.GetType().Name);

        http.Response.StatusCode = status;
        var pd = new ProblemDetails { Status = status, Title = titulo };   // nunca ex.Message em 5xx
        if (erros is not null) pd.Extensions["erros"] = erros;

        return await problemDetails.TryWriteAsync(new() { HttpContext = http, ProblemDetails = pd, Exception = ex });
    }
}

// Program.cs
builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = c =>
    c.ProblemDetails.Extensions["traceId"] = Activity.Current?.TraceId.ToString() ?? c.HttpContext.TraceIdentifier);
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
app.UseExceptionHandler();   // antes de tudo
app.UseStatusCodePages();    // 401/403/404 sem corpo também viram ProblemDetails
```

**Resposta padronizada** (o mesmo formato para todo erro):

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.10",
  "title": "Este formulário está encerrado e não aceita novas respostas.",
  "status": 409,
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

**O que nunca sai numa resposta**, e por quê:

| Nunca expor | Como é garantido |
|---|---|
| Stack trace | O handler não inclui `ex.ToString()`. A página de exceção do desenvolvedor só existe em Development. |
| Query SQL / nomes de tabela | `DbUpdateException` traduzida (7.2) e `EnableSensitiveDataLogging` desligado fora de dev |
| Caminhos do servidor | O handler devolve só o título padronizado. Em 5xx a mensagem é fixa. |
| Tokens, credenciais | Nunca estão em mensagens de exceção do domínio ou da aplicação, e os logs filtram headers |
| Dados pessoais | Mensagens de negócio não incluem nome, e-mail ou matrícula ("Egresso não encontrado", não "Egresso fulano@...") |
| Infraestrutura | Header `Server` removido (`o.AddServerHeader = false` no Kestrel), sem versão do framework |

### 7.4 Correlation ID / Request ID

- O ASP.NET Core 8 já cria um `Activity` por requisição, com **W3C Trace Context** (`traceparent`). O `TraceId` dele é o identificador de correlação natural: atravessa chamadas HTTP de saída (`HttpClient`) e aparece em ferramentas de observabilidade (OpenTelemetry).
- O `traceId` vai no `ProblemDetails` (acima) e em **todos os logs** daquela requisição, via `builder.Logging.AddJsonConsole(o => o.IncludeScopes = true)`. O ASP.NET já cria o escopo com `TraceId`/`SpanId`/`RequestId`.
- Se um sistema chamador mandar `X-Correlation-ID`, um middleware pequeno o coloca num escopo de log e o devolve no header de resposta, **depois de validar o formato** (ex.: até 64 caracteres alfanuméricos, para evitar injeção de log).
- Fluxo de suporte: o usuário relata "erro 4bf92f35..." e a equipe busca esse ID no agregador de logs, onde está o stack trace completo.

### 7.5 Exceções × Result Pattern

O projeto já usa exceções para erros de negócio. **Recomendo manter**, com a hierarquia acima:
- É consistente com o que existe e com o handler global.
- O custo de desempenho das exceções é irrelevante no volume do Conexa.
- Evita espalhar `if (!resultado.Sucesso) return ...` por todas as camadas.

O *Result Pattern* é avaliado na seção 8. Vale considerá-lo só em fluxos de **processamento em lote**, como a importação, onde falhas parciais são esperadas e devem ser acumuladas (o `ResultadoImportacaoDto` já faz isso).

---

## 8. Padrões de projeto: quando vale a pena

Legenda: ✅ adotar agora · 🔜 adotar quando surgir a necessidade descrita · ❌ não adotar

| Padrão | Finalidade | Benefícios | Desvantagens | No Conexa | Veredito |
|---|---|---|---|---|---|
| **Repository** | Abstrair coleção de entidades | Isola persistência | Sobre o EF, duplica o `DbSet` (que já é repositório) e o `DbContext` (que já é Unit of Work). O genérico (`IRepository<T>`) vaza `IQueryable` ou limita consultas. | `IConexaDbContext` já cumpre o papel | ❌ genérico. 🔜 específico só se uma consulta complexa for reutilizada em vários casos de uso (então vira um *query service*). |
| **Service (de aplicação)** | Orquestrar um conjunto de casos de uso relacionados | Simples, coeso por assunto | Pode virar "classe Deus" se crescer sem controle | `FormsService`, `IndicadoresService` | ✅ agrupado **por funcionalidade**. Dividir quando passar de ~300 linhas ou de ~6 dependências. |
| **Use Case / Interactor** | Uma classe por operação de negócio | Responsabilidade única e testes muito focados | Muitos arquivos quando as operações são triviais | `RegistrarResposta` (token + regras + auditoria + e-mail) justifica | 🔜 só para fluxos complexos. Os CRUDs ficam no service da funcionalidade. |
| **DTO** | Contrato de entrada e saída, separado da entidade | Segurança (não vaza colunas), versionamento da API, *overposting* impossível | Mais tipos | Já usado, com `record` | ✅ e **por nível de acesso** (`EgressoResumoDto`, `EgressoContatoDto`, `EgressoSensivelDto`) |
| **Mapper** | Converter entidade ↔ DTO | Centraliza conversão | Bibliotecas de mapeamento automático (AutoMapper) copiam **por nome**, e uma propriedade sensível nova pode sair na API sem ninguém notar. AutoMapper e MediatR passaram a ter licença comercial em 2025. | Hoje: projeções `Select(new Dto(...))` | ✅ **manual e explícito**: projeções LINQ ou métodos de extensão `ToDto()`. ❌ AutoMapper. |
| **Unit of Work** | Agrupar alterações numa transação | Consistência | Abstração própria sobre o EF é redundante | `SaveChangesAsync` do contexto já é UoW | ✅ (o próprio DbContext). ❌ classe UoW extra. |
| **Dependency Injection** | Fornecer dependências de fora | Desacoplamento e testes | — | Já usado | ✅ |
| **Factory** | Encapsular criação complexa | Garante objetos válidos | Indireção para criação simples | Método estático `RespostaForms.Criar(...)` | ✅ como **método de fábrica na entidade**. ❌ classes `XFactory` separadas. |
| **Strategy** | Trocar algoritmo em tempo de execução | Aberto para extensão (OCP) | Indireção se só houver uma variação | Fontes de importação (CSV do sistema acadêmico, API do sistema acadêmico) e provedores de formulário | 🔜 quando houver a **segunda** fonte ou provedor |
| **Adapter** | Traduzir uma interface externa para a interna | O formato externo não contamina o núcleo | Uma classe por integração | Payload do Microsoft/Google Forms → `RegistrarRespostaDto`, e envio de e-mail | ✅ em **toda integração externa** |
| **Middleware** | Tratar aspectos transversais no pipeline HTTP | Um só lugar para erros, correlação e cabeçalhos | Ordem importa | Erros, correlation ID, cabeçalhos de segurança | ✅ |
| **Validators** | Separar validação da lógica | Regras testáveis isoladamente | Mais uma classe por comando | DataAnnotations (nível 1) + invariantes no domínio (nível 3) | ✅ níveis 1 e 3. 🔜 FluentValidation para o nível 2. |
| **Domain Events** | Notificar que algo aconteceu no domínio | Desacopla efeitos colaterais (e-mail, auditoria) | Fluxo menos explícito, mais difícil de depurar | Possível: "RespostaRegistrada" → e-mail de agradecimento | 🔜 quando houver 2 ou mais reações ao mesmo evento. Hoje chamar direto é mais claro. |
| **CQRS** | Separar modelos de leitura e escrita | Consultas otimizadas sem afetar regras de escrita | Na versão "completa" (bancos separados, sincronização): consistência eventual e muita infraestrutura | Indicadores são só leitura e pesados | ✅ **leve**: `IndicadoresService` só lê (`AsNoTracking`, projeções), comandos ficam nos outros services. ❌ bancos separados. |
| **Event-Driven Architecture** | Componentes reagem a eventos por um broker | Desacoplamento e escala | Broker, consistência eventual, idempotência, observabilidade distribuída | Nenhum consumidor externo de eventos hoje | ❌ agora. 🔜 com integração em tempo real com outros sistemas da IES. |
| **Result Pattern** | Retornar sucesso/erro em vez de lançar exceção | Fluxo explícito, sem custo de exceção | Verboso. Duplica o tratamento de erros que o handler global centraliza. | Exceções tipadas + handler (seção 7) | ❌ como padrão geral. ✅ em lotes com falhas parciais (importação), como já é feito. |

**Sobre MediatR:** é muito usado para "um handler por caso de uso", mas adiciona indireção (fica difícil seguir o fluxo com F12) e, desde 2025, tem licença comercial nas versões novas. Os mesmos benefícios (autorização e validação transversais) podem ser obtidos com **filtros de ação** e **políticas** do ASP.NET Core. **Não recomendado.**

---

## 9. Estrutura de pastas proposta

Os princípios:
1. **Manter os 5 projetos existentes.** Os nomes já comunicam a camada.
2. **Dentro da Application, organizar por funcionalidade** (*vertical slice*), não por tipo técnico. Tudo de "Respostas" fica junto.
3. **Pastas `Common/`** para o que é realmente compartilhado.
4. **Testes espelham os projetos.**

```
Conexa/
├── Conexa.slnx
├── Directory.Build.props              # TargetFramework, Nullable, TreatWarningsAsErrors, analisadores (um lugar só)
├── Directory.Packages.props           # versões centralizadas de pacotes (resolve S11)
├── .editorconfig                      # convenções de código + regras de analisadores de segurança
├── .github/
│   ├── workflows/ci.yml               # build, testes, pacotes vulneráveis, CodeQL
│   └── dependabot.yml
├── docs/
│   ├── ARQUITETURA.md                 # este documento
│   ├── adr/                           # registros de decisões (1 arquivo curto por decisão)
│   └── LGPD.md                        # inventário de dados, bases legais, retenção
│
├── src/                               # (opcional) mover os projetos para src/ e tests/; não é obrigatório
│
├── Conexa.Domain/                     # ── DOMAIN: zero dependências externas
│   ├── Entities/                      # Curso, Turma, Pessoa, Forms, RespostaForms, ConviteForms...
│   ├── ValueObjects/                  # Nota, Email, Matricula: validam a si mesmos
│   ├── Enums/                         # (hoje "Enum/") SituacaoEnum, MotivoDesligamentoEnum...
│   └── Exceptions/                    # DomainException, RegraDeNegocioException
│
├── Conexa.Application/                # ── APPLICATION: casos de uso, contratos, DTOs
│   ├── Common/
│   │   ├── Interfaces/                # IConexaDbContext, IUsuarioAtual, IEmailSender,
│   │   │                              # IGeradorTokenConvite, IAuditoria, IProvedorFormulario
│   │   ├── Exceptions/                # ConexaApplicationException, NaoEncontrado, Validacao,
│   │   │                              # Conflito, AcessoNegado
│   │   ├── Security/                  # Permissoes (constantes), Anonimizacao (k-anonimato)
│   │   ├── Paginacao/                 # PaginaRequest, PaginaResultado<T>
│   │   └── Mappings/                  # extensões ToDto() compartilhadas (quando houver)
│   ├── Cadastro/                      # Cursos e turmas
│   │   ├── CadastroService.cs
│   │   └── CadastroDtos.cs
│   ├── Egressos/
│   │   ├── EgressosService.cs         # listar (resumo / contato / sensível), importar, anonimizar
│   │   ├── EgressoDtos.cs             # EgressoResumoDto, EgressoContatoDto, EgressoSensivelDto
│   │   └── ImportarEgressosValidator.cs
│   ├── Forms/
│   │   ├── FormsService.cs            # criar, encerrar, disparar convites, pendentes
│   │   └── FormsDtos.cs
│   ├── Respostas/
│   │   ├── RegistrarRespostaUseCase.cs  # fluxo complexo → caso de uso dedicado
│   │   ├── RespostasService.cs          # consultas de respostas individuais
│   │   ├── RespostaDtos.cs
│   │   └── RegistrarRespostaValidator.cs
│   ├── Indicadores/                   # lado de leitura (CQRS leve)
│   │   ├── IndicadoresService.cs
│   │   ├── IndicadoresDtos.cs
│   │   └── IndicadoresHelper.cs
│   └── Auditoria/
│       └── AcaoAuditoria.cs           # enum das ações auditáveis
│
├── Conexa.Infra/                      # ── INFRASTRUCTURE: tecnologia concreta
│   ├── Persistence/
│   │   ├── ConexaDbContext.cs         # + filtros globais de escopo
│   │   ├── Configurations/            # IEntityTypeConfiguration<T> (já existe)
│   │   ├── Converters/                # ProtecaoConverter (criptografia de coluna)
│   │   ├── Interceptors/              # AuditoriaInterceptor (SaveChanges)
│   │   └── Migrations/                # (já existe)
│   ├── Security/
│   │   ├── GeradorTokenConvite.cs
│   │   └── DataProtectionSetup.cs     # persistência e proteção das chaves
│   ├── Integrations/
│   │   ├── Email/                     # SmtpEmailSender (ou Microsoft Graph)
│   │   ├── Forms/                     # GoogleFormsAdapter, MicrosoftFormsAdapter
│   │   └── SistemaAcademico/          # adapter de importação
│   ├── Auditoria/
│   │   └── AuditoriaRepositorio.cs    # implementação de IAuditoria
│   └── DependencyInjection.cs         # AddConexaInfra()
│
├── Conexa.CrossCutting/               # ── COMPOSITION ROOT
│   └── DependencyInjection.cs         # AddConexa() = Application + Infra
│
├── Conexa.API/                        # ── PRESENTATION
│   ├── Controllers/
│   │   ├── Admin/                     # área autenticada: Cursos, Turmas, Egressos, Forms, Indicadores
│   │   └── Publico/                   # área anônima: ConvitesController (só responder)
│   ├── Middlewares/
│   │   ├── GlobalExceptionHandler.cs
│   │   ├── CorrelationIdMiddleware.cs
│   │   └── CabecalhosSegurancaMiddleware.cs
│   ├── Authorization/                 # equivalente aos "Guards"
│   │   ├── PoliticasConfig.cs         # FallbackPolicy + uma política por permissão
│   │   ├── ApiKeyAuthenticationHandler.cs   # autenticação das integrações
│   │   └── UsuarioAtualHttp.cs        # implementação de IUsuarioAtual
│   ├── Configurations/                # extensões de Program.cs, por assunto
│   │   ├── AutenticacaoConfig.cs
│   │   ├── RateLimitConfig.cs
│   │   ├── SwaggerConfig.cs
│   │   └── LoggingConfig.cs
│   ├── appsettings.json               # sem secrets
│   └── Program.cs                     # curto: só chama as extensões
│
└── tests/
    ├── Conexa.Domain.Tests/           # invariantes, objetos de valor (rápidos, sem I/O)
    ├── Conexa.Application.Tests/      # casos de uso com SQLite em memória + fakes
    ├── Conexa.Infra.Tests/            # repositório/EF contra SQL Server real (Testcontainers)
    ├── Conexa.API.Tests/              # WebApplicationFactory: HTTP, autenticação, autorização,
    │                                  # isolamento, erros, contratos
    └── Conexa.Architecture.Tests/     # regras de dependência entre camadas (NetArchTest)
```

**Sobre "Guards":** no ASP.NET Core, o equivalente são **políticas de autorização** + `IAuthorizationHandler` (para regras que dependem do recurso, como "este formulário é de um curso meu?"). Ficam em `Conexa.API/Authorization/`.

**Migração da estrutura atual:** não precisa ser feita de uma vez. Os passos mais seguros, nesta ordem:
1. Criar `Common/Exceptions` e mover as exceções.
2. Mover os services para pastas por funcionalidade (só muda o namespace).
3. Renomear `interfaces/` → `Common/Interfaces/` e `Enum/` → `Enums/`.
4. Criar `tests/`.

Cada passo é um commit separado, e o build deve passar a cada um.

---

## 10. Estratégia de testes

### 10.1 Pirâmide e ferramentas

```
              ▲  E2E/segurança dinâmica (OWASP ZAP baseline): poucos, no CI noturno
             ▲▲▲  API (WebApplicationFactory): autenticação, autorização, isolamento, erros, contrato
           ▲▲▲▲▲  Integração (Testcontainers SQL Server): mapeamento, migrations, índices, filtros
        ▲▲▲▲▲▲▲▲▲  Casos de uso (SQLite em memória + fakes): regras de aplicação
     ▲▲▲▲▲▲▲▲▲▲▲▲▲▲  Unitários de domínio: invariantes e objetos de valor
```

| Ferramenta | Uso |
|---|---|
| xUnit + FluentAssertions (ou Shouldly) | Base de todos os testes |
| `Microsoft.Extensions.TimeProvider.Testing` | `FakeTimeProvider` para prazos e expiração |
| SQLite em memória | Casos de uso rápidos (o teste de fluxo já feito neste projeto usou essa abordagem) |
| `Testcontainers.MsSql` | SQL Server real em contêiner: comportamento idêntico ao de produção (collation, índices únicos, `FromSql`) |
| `Microsoft.AspNetCore.Mvc.Testing` | API completa em memória, com autenticação de teste |
| `NetArchTest.Rules` | Regras de arquitetura |
| `Verify` (opcional) | *Snapshot* do contrato OpenAPI |

### 10.2 O que testar em cada tipo

**Unitários (Domain):** cada invariante tem teste positivo e negativo.

```csharp
[Theory, InlineData(0), InlineData(6)]
public void Nota_fora_do_intervalo_e_rejeitada(int valor) =>
    FluentActions.Invoking(() => new Nota(valor)).Should().Throw<RegraDeNegocioException>();
```

**Casos de uso (Application):** regras que dependem de estado, como "formulário encerrado não aceita resposta", "convite usado não pode ser reutilizado", "convite expirado" (com `FakeTimeProvider`), "importação atualiza pela matrícula", "indicador suprime grupos < 5".

**Repositórios/EF (Infra, SQL Server real):**
- `dotnet ef migrations has-pending-model-changes` no CI (modelo = migrations).
- Índices únicos de fato barram duplicidade, e a `DbUpdateException` vira `ConflitoException`.
- Os filtros globais de escopo são traduzidos para SQL corretamente.
- O `ProtecaoConverter` grava texto cifrado (ler a coluna com SQL puro e verificar que **não** contém o texto original).

**Autenticação e autorização (API):**
- **Teste de inventário:** percorre todos os endpoints (`EndpointDataSource`) e falha se algum não tiver política, exceto uma lista explícita de anônimos. Assim um endpoint novo esquecido quebra o build.
- Uma tabela de testes **perfil × endpoint × status esperado** (200/403/401), gerada a partir da matriz da seção 6.3.
- Sem token: 401. Token expirado: 401. Token de outro *audience*: 401.

```csharp
[Fact]
public async Task Todo_endpoint_exige_autorizacao_exceto_os_publicos()
{
    var endpoints = _factory.Services.GetRequiredService<EndpointDataSource>().Endpoints.OfType<RouteEndpoint>();
    var abertos = endpoints
        .Where(e => e.Metadata.GetMetadata<IAllowAnonymous>() is not null)
        .Select(e => e.RoutePattern.RawText);

    abertos.Should().BeEquivalentTo(["api/publico/convites/{token}/resposta"]);
}
```

**Isolamento de dados (API + banco):**
- Com os dados do curso A e do curso B, o coordenador de A chama **todos** os endpoints de leitura e nenhum resultado contém IDs de B.
- O acesso direto a um recurso de B (`GET /api/forms/{idDeB}/respostas`) devolve **404**.
- Os indicadores do coordenador de A somam só os egressos de A.
- O cache, quando existir, não devolve para A um resultado calculado para B (a chave do cache inclui o escopo).

**Tratamento de exceções:**
- Cada tipo de exceção produz o status e o formato `ProblemDetails` esperados.
- Um endpoint de teste que lança `InvalidOperationException("SELECT * FROM Pessoa WHERE ...")`: a resposta 500 **não contém** "SELECT", "Pessoa", "at Conexa.", nem caminhos (`/home/`, `C:\`), e contém `traceId`.
- O mesmo `traceId` aparece no log capturado.

**Segurança:**
- Sem dados sensíveis nos DTOs de resumo: um teste com reflection verifica que `EgressoResumoDto` não tem propriedades `Cor`, `NecessidadeEspecial`, `Email`, `Telefone`.
- Rate limiting: a 11ª requisição pública em 1 minuto devolve 429.
- Token de convite inválido, expirado ou usado devolve **mensagem idêntica** (sem enumeração).
- Cabeçalhos de segurança presentes e header `Server` ausente.
- No CI: `dotnet list package --vulnerable --include-transitive` falha o build se houver vulnerabilidade alta. CodeQL (SAST) e secret scanning do GitHub. OWASP ZAP baseline (DAST) contra o ambiente de homologação, semanalmente.

**Contratos:**
- *Snapshot* do `swagger.json`: qualquer mudança no contrato aparece no PR como diff e precisa ser aprovada de forma consciente (evita quebrar o front-end ou a integração do Forms).
- O adapter do Forms tem teste com um payload real (anonimizado) do Microsoft/Google Forms.

**Arquitetura:**

```csharp
[Fact]
public void Domain_nao_depende_de_nenhuma_outra_camada_nem_de_EF() =>
    Types.InAssembly(typeof(Pessoa).Assembly).ShouldNot()
        .HaveDependencyOnAny("Conexa.Application", "Conexa.Infra", "Microsoft.EntityFrameworkCore", "Microsoft.AspNetCore")
        .GetResult().IsSuccessful.Should().BeTrue();

[Fact]
public void Application_nao_conhece_Infra_nem_SqlServer_nem_HTTP() =>
    Types.InAssembly(typeof(FormsService).Assembly).ShouldNot()
        .HaveDependencyOnAny("Conexa.Infra", "Microsoft.EntityFrameworkCore.SqlServer", "Microsoft.AspNetCore")
        .GetResult().IsSuccessful.Should().BeTrue();
```

**Regressão:** todo bug corrigido ganha um teste que o reproduz **antes** da correção. A suíte inteira roda em cada PR.

### 10.3 Como garantir que mudanças não quebrem regras nem segurança

1. **CI obrigatório no PR** (GitHub Actions): build com `TreatWarningsAsErrors`, todos os testes, verificação de migrations pendentes, pacotes vulneráveis e CodeQL. **Proteção de branch no `master`**: merge só com CI verde e uma revisão.
2. **Testes de inventário** (endpoints × políticas, DTOs × campos sensíveis): falham sozinhos quando alguém adiciona algo sem pensar em segurança.
3. **Checklist de segurança no template de PR:** "expõe dado pessoal novo?", "endpoint novo tem política?", "loga algum dado pessoal?", "precisa de auditoria?".
4. **Cobertura** como indicador, não como meta: acompanhar, com foco em `Domain` e `Application`.
5. **ADRs** (`docs/adr/`): cada decisão relevante (ex.: "usar Entra ID", "k = 5") registrada em meia página, para que mudanças futuras não desfaçam a decisão sem saber o motivo.

---

## 11. Evolução e escalabilidade

**Princípio:** não implementar nada desta seção antes de existir um sinal concreto (métrica, requisito). A arquitetura recomendada permite adicionar cada item **sem reestruturar**.

| Crescimento | Sinal para agir | Primeiro passo (barato) | Passo seguinte |
|---|---|---|---|
| **Usuários** | Tempo de resposta p95 > 500 ms ou CPU alta | Garantir API **sem estado** (já é), chaves do Data Protection compartilhadas, rate limiting por usuário | Várias instâncias atrás de um balanceador (escala horizontal). Nada no código muda. |
| **Volume de dados** | `IndicadoresService` lento: hoje ele agrega **em memória**, o que serve até dezenas de milhares de respostas | Mover agregações para `GROUP BY` no SQL (LINQ `GroupBy` traduzido). Paginação em todas as listagens. Índices pelos filtros (curso, data). | Tabela de indicadores **pré-calculados** atualizada por job, ou *indexed views* no SQL Server. A interface do `IndicadoresService` não muda (CQRS leve). |
| **Integrações** | Segunda fonte de importação ou segundo provedor de formulário | *Adapter* por integração (já previsto) | *Strategy* para escolher a integração por configuração. `HttpClient` com resiliência (`Microsoft.Extensions.Http.Resilience`: retry, timeout, circuit breaker). |
| **Processamento assíncrono** | Envio de centenas de convites por e-mail trava a requisição | `Channel<T>` + `BackgroundService` (nativo, sem dependência) | **Hangfire** (persistente no próprio SQL Server, com retry e painel) quando for preciso sobreviver a reinícios |
| **Filas e mensageria** | Outros sistemas da IES precisam reagir a eventos do Conexa, ou o volume de jobs excede um processo | Padrão **Outbox**: o evento é gravado na mesma transação do dado e publicado depois. Garante que nenhum evento se perca. | Broker (Azure Service Bus / RabbitMQ), consumido por um *worker* separado |
| **Cache** | Indicadores muito consultados e caros | `IMemoryCache` (ou *Output Caching* do .NET 8) com **chave = filtro + escopo do usuário** e expiração curta. Nunca guardar dados pessoais em cache compartilhado. | **Redis** (`IDistributedCache`/HybridCache) quando houver mais de uma instância |
| **Módulos** | Surgem subdomínios grandes e independentes (ex.: "Empregabilidade", "Eventos de ex-alunos", "Doações") | As pastas por funcionalidade viram **módulos** com fronteira explícita (monólito modular): cada um com seu `DependencyInjection` e, se necessário, seu schema no banco | Projetos separados por módulo dentro da mesma solução |
| **Microsserviços** | Equipes diferentes com ritmos diferentes, **ou** um módulo com carga muito diferente do resto | — | Extrair **só esse módulo**, que já terá fronteira clara e eventos via Outbox. Antes disso, microsserviços só trazem custo. |

**Observabilidade (pré-requisito para escalar com segurança):** OpenTelemetry (traces, métricas, logs) exportando para um agregador. O `traceId` das respostas de erro já fica compatível com essa evolução.

---

## 12. Recomendação final

### 1. Arquitetura principal
**Clean Architecture pragmática**, que já é a estrutura do projeto (Domain, Application, Infra, API, CrossCutting). Deve ser **consolidada, não substituída**.

### 2. Arquiteturas e padrões complementares
- **Organização por funcionalidade (*vertical slice*) dentro da Application.**
- **CQRS leve:** leitura analítica (indicadores) separada dos comandos, no mesmo banco.
- **Adapter** para cada integração externa.
- **DTOs por nível de acesso**, com **mapeamento manual**.
- **Middleware/`IExceptionHandler`** para erros, correlação e cabeçalhos.
- **Exceções tipadas + ProblemDetails** em vez de Result Pattern (exceto em lotes).
- **DbContext como Unit of Work e repositório** (sem camada extra).
- **Métodos de fábrica e objetos de valor** no Domain, para as invariantes.
- **Use cases dedicados** só para fluxos complexos (ex.: `RegistrarRespostaUseCase`).

### 3. Justificativa técnica

| Escolha | Por quê |
|---|---|
| Clean Architecture | Isola regras e dados sensíveis atrás de contratos, concentra autorização e escopo na Application, permite testar sem banco e já está implantada (custo zero de migração) |
| Vertical slice interno | Localiza tudo de uma funcionalidade num lugar. A equipe é pequena e as mudanças costumam ser por funcionalidade, não por camada. |
| CQRS leve | O sistema é dominado por leitura analítica. Separar permite otimizar consultas (e futuramente pré-calcular) sem tocar nas regras de escrita. |
| DTO por nível de acesso + mapeamento manual | Mecanismo concreto de **minimização de dados**: o que não está no DTO não sai, e nenhuma ferramenta copia campos "por acaso" |
| Exceções + handler global | Consistente com o código atual, um único ponto que garante que nada interno vaza |
| Sem Repository genérico / UoW próprio | O EF Core já implementa os dois. Uma abstração a mais é custo sem ganho. |

### 4. O que evitar, e por quê

| Evitar | Motivo |
|---|---|
| **Microsserviços** | Aumentam a superfície de ataque e o custo operacional sem nenhum requisito que os justifique |
| **Event-Driven / Event Sourcing** | Consistência eventual e complexidade sem consumidores de eventos |
| **CQRS com bancos separados** | Sincronização e consistência eventual para um volume que um SQL Server atende com folga |
| **Repository genérico (`IRepository<T>`)** | Duplica o EF e vaza `IQueryable` ou limita consultas |
| **AutoMapper** | Mapeamento por convenção pode expor campo sensível novo sem ninguém notar. Licença comercial nas versões novas. |
| **MediatR** | Indireção sem ganho que filtros e políticas do ASP.NET não deem. Licença comercial nas versões novas. |
| **JWT com usuário e senha próprios** | Reinventa autenticação. Prefira OIDC institucional ou ASP.NET Identity. |
| **Interface para cada classe** | Dobra arquivos sem ganho. Interface só para o que varia ou isola infraestrutura. |
| **Token em `localStorage`, dados pessoais em log, stack trace em resposta** | Vetores clássicos de vazamento |

### 5. Organização de camadas e módulos
Conforme a seção 9: 5 projetos mantidos, Application por funcionalidade com `Common/`, Infra por tecnologia (`Persistence`, `Security`, `Integrations`), API com `Controllers/Admin` e `Controllers/Publico` separados, mais `Authorization/`, `Middlewares/` e `Configurations/`. Regras de dependência garantidas por testes de arquitetura.

### 6. Interfaces e contratos
- A interface fica **na Application** (quem usa) e a implementação **na Infra ou na API** (quem conhece a tecnologia).
- Interfaces só para: dados (`IConexaDbContext`), ambiente (`IUsuarioAtual`, `TimeProvider`), serviços externos (`IEmailSender`, `IProvedorFormulario`), segurança (`IGeradorTokenConvite`, `IAuditoria`).
- Os services de aplicação são injetados como classe concreta.
- Registro por camada (`AddConexaInfra`, `AddConexaApplication`) com Scoped/Singleton conforme 5.3, e `ValidateOnBuild` em desenvolvimento.

### 7. Tratamento de exceções
Hierarquia Domain → Application → Infra traduzida (7.2). `GlobalExceptionHandler` com `IExceptionHandler` e `ProblemDetails`. Mensagem específica para erros esperados e genérica para os inesperados. `traceId` em toda resposta de erro e em todo log. 404 para recurso fora do escopo. Testes que garantem que nada interno aparece na resposta.

### 8. Segurança e proteção de dados (prioridades)
1. **Autenticação** via OIDC institucional (ou ASP.NET Identity) + **negação por padrão**.
2. **RBAC por permissões** + **filtro global de escopo por curso**.
3. **Convite com token** (só o hash no banco) para a área pública, com mensagens genéricas.
4. **DTOs por nível de acesso**. Dados sensíveis só com permissão específica.
5. **Criptografia:** TLS + HSTS em trânsito. TDE + backups cifrados + criptografia de coluna para os campos sensíveis em repouso.
6. **Supressão de grupos < 5** nos indicadores.
7. **Secrets** fora do repositório (User Secrets / cofre), **logins SQL separados** para a aplicação e para as migrations.
8. **Rate limiting**, limite de corpo e paginação.
9. **Auditoria** de acesso e alteração de dados pessoais. **Logs só com IDs.**
10. **Backups testados** e política de retenção e anonimização (LGPD).

### 9. Testes
Pirâmide da seção 10, com cinco projetos de teste. Itens obrigatórios: **inventário de endpoints × políticas**, **matriz perfil × endpoint**, **isolamento entre cursos**, **erros sem vazamento**, **regras de arquitetura** e **CI com bloqueio de merge**.

### 10. Preparação para crescimento
API sem estado, CQRS leve, *adapters* e organização por funcionalidade já deixam o caminho aberto. Cada passo da seção 11 (SQL `GROUP BY`, jobs, cache, Outbox, módulos) entra **quando houver sinal concreto**, sem reestruturar o que existe.

---

## 13. Plano de implementação em etapas

Ordem sugerida, priorizando o risco. Cada etapa é um PR pequeno, com testes.

| Etapa | Conteúdo | Resolve |
|---|---|---|
| **1. Fechar a porta** | Autenticação (OIDC ou Identity), `FallbackPolicy` de negação por padrão, políticas por permissão nos controllers, teste de inventário de endpoints | S1 |
| **2. Erros e observabilidade** | Hierarquia de exceções, `GlobalExceptionHandler` + ProblemDetails + `traceId`, logs JSON estruturados, HSTS, cabeçalhos de segurança | S6, A1 |
| **3. Área pública segura** | `ConviteForms` com token (hash), endpoint público com rate limiting e limite de corpo, mensagens genéricas, credencial de integração | S2, S4, S7 |
| **4. Minimização e escopo** | DTOs por nível de acesso, `IUsuarioAtual`, filtro global por curso, testes de isolamento, paginação, limite na importação | S3 (parcial), S9 |
| **5. Dados sensíveis e LGPD** | Criptografia de coluna, supressão k ≥ 5 nos indicadores, auditoria, casos de uso de exportar e anonimizar, política de retenção | S3, S5, S8 |
| **6. Operação** | Secrets em cofre, logins SQL separados, TDE e backups cifrados com teste de restauração, CI com CodeQL/Dependabot/pacotes vulneráveis, `Directory.Packages.props` | S10, S11 |
| **7. Organização** | Pastas por funcionalidade, `Common/`, objetos de valor e fábricas no Domain, `TimeProvider`, projetos de teste e testes de arquitetura | A2–A5 |
| **8. Modelagem** | `DataNascimento` no lugar de `Idade`, remover a duplicação de `FormsRespondido`, unicidade de `Curso`, revisar nomes | A6 |

As etapas 1 a 3 são as mais urgentes: **sem elas, o sistema não deve receber dados reais.**
