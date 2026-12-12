# Módulo de OKRs (CoreHR) — Arquitetura, Fluxo End-to-End e Trade-offs

> [!NOTE]
> **Repositório de Apresentação (Recorte Arquitetural)**
> Este repositório reúne exclusivamente o recorte técnico do **módulo de OKRs** extraído dos projetos `corehr-api` (ASP.NET Core / .NET 10 + EF Core + SQL Server) e `corehr-front` (React / TypeScript), organizado para fins de apresentação técnica, revisão de arquitetura e estudo de trade-offs — sem expor módulos externos ou configurações sensíveis do restante da plataforma.
>
> **Estado atual da entrega:** Fases **F0 (Fundação de Persistência)** e **F1 (Ciclos e Leitura de Objetivos)** implementadas na API e integradas ao front. As fases **F2 a F7** (escrita de objetivos, key results, check-ins/motor de cálculo, agregações/painel do líder, tarefas e lembretes) operam no front como uma **camada de overlay em `localStorage`** sobre os dados reais da API.

---

## Estrutura deste Repositório

```text
presentation-okr-corehr/
├── README.md                  # Este guia de arquitetura, fluxo e trade-offs
├── docs/                      # Modelo de dados, contrato HTTP, roadmap e DDL SQL Server
│   ├── okr-data-model.md
│   ├── okr-frontend-api.md
│   ├── roadmaps/20260902_okr-backend-foundation-and-read-endpoints-roadmap.md
│   └── sql/dev-okr-migration-idempotent.sql
├── backend/                   # Recorte do módulo OKR em ASP.NET Core / EF Core / xUnit
│   ├── MetalGroup.API/
│   ├── MetalGroup.ApplicationService/
│   ├── MetalGroup.ApplicationService.Tests/
│   ├── MetalGroup.Domain/
│   ├── MetalGroup.Infra.CrossCutting/
│   └── MetalGroup.Infra.Data/
└── frontend/                  # Recorte do módulo OKR em React / TypeScript
    └── src/
        ├── services/modules/okr/
        └── pages/Okr/
```

---

## 1. Decisões de Arquitetura do Módulo de OKRs

### 1.1 Modelagem de Dados (SQL Server & EF Core)

O módulo nasceu do zero em uma única migration aditiva ([20260902174947_AddOkrModuleTables.cs](backend/MetalGroup.Infra.Data/Migrations/20260902174947_AddOkrModuleTables.cs) / [dev-okr-migration-idempotent.sql](docs/sql/dev-okr-migration-idempotent.sql)), criando **8 tabelas novas** sem `ALTER` em tabelas legadas:

```mermaid
erDiagram
    PlatformCustomer ||--o{ OkrCycle : "escopo tenant"
    PlatformCustomer ||--o{ OkrObjective : "escopo tenant"
    OkrCycle ||--o{ OkrObjective : "contem"
    OkrObjective ||--o{ OkrObjective : "alinhamento (IdParentOkrObjective)"
    OkrObjective ||--o{ OkrObjectiveParticipant : "pool de participantes"
    OkrObjective ||--o{ OkrKeyResult : "possui"
    OkrKeyResult ||--o{ OkrKeyResultParticipant : "participantes"
    OkrKeyResult ||--o{ OkrKeyResultPartialTarget : "metas mensais (1..12)"
    OkrKeyResult ||--o{ OkrCheckin : "historico imutavel"
    OkrKeyResult ||--o{ OkrTask : "kanban"
```

| # | Decisão | Implementação no código | Reversibilidade |
|---|---|---|---|
| 1 | **Ciclo como entidade de primeira classe** | `OkrCycle` com `StartDate`, `EndDate`, `Status` (`Open`/`Closed`) e `Name` único por tenant. O campo `cycle` no JSON do objetivo segue sendo `string` (`OkrCycle.Name`) para preservar compatibilidade com o front. | Baixa após dados em produção |
| 2 | **`OkrKeyResultPartialTarget` como tabela filha** | Fora do roadmap original (que previa array/JSON). Cada mês é uma linha com `UNIQUE (IdOkrKeyResult, MonthNumber)` e `CHECK (MonthNumber BETWEEN 1 AND 12)`, mapeada de volta para `decimal[]` ordenado no DTO. | Média |
| 3 | **`OkrCheckin` imutável (append-only)** | Sem `UpdatedAt` e sem `DeletedAt`. Cada check-in é tratado como fato histórico auditável. | Média |
| 4 | **Soft delete em dois níveis** | `Inactive` (`bit`, default `0`) representa exclusão lógica de **produto** (exposta no JSON); `DeletedAt` / `IdUserOfDeletion` representa soft delete **técnico** (filtrado em todas as queries). | Alta |
| 5 | **`Code` como `int IDENTITY` global** | `ValueGeneratedOnAdd().UseIdentityColumn()` com `PropertySaveBehavior.Ignore` após criação. Não reinicia por tenant nem por ciclo — serve para ordenação estável (`ORDER BY Code`). | Média |
| 6 | **Vínculo direto com entidades concretas do organograma** | `OkrObjective` aponta direto para `Employee`, `CompanyArea` (time) ou `Company` (empresa), **não** para `CompanyGroup`. Um objetivo pertence a uma área *ou* a uma empresa, nunca ao par; `CompanyGroup` continua resolvendo hierarquia/liderança na F5. | Alta |
| 7 | **Valores derivados persistidos** | `Progress` (`decimal(5,2)`) e `Confidence` (`int?`) são colunas gravadas em `OkrObjective` e `OkrKeyResult`, em vez de calculadas on-the-fly na leitura. F1 apenas lê; F4 tornará o servidor a fonte de verdade. | Alta |
| 8 | **Integridade defensiva no banco** | `CHECK` constraints para `Weight` (`1..100`), `Progress` (`0..100`), `EndDate >= StartDate` e `MonthNumber` (`1..12`); todas as FKs com `OnDelete(DeleteBehavior.NoAction)`; índices filtrados por `[DeletedAt] IS NULL`. | Alta |
| 9 | **Listagem filtra `Inactive`, detalhe não** | `GetByFilterAsync` aplica `!x.Inactive` (boards escondem excluídos); `GetByIdAsync` não filtra `Inactive` (links diretos continuam abrindo com flag `inactive: true`). | Alta |
| 10 | **Fix de tooling do EF Core 10** | Pin explícito de `Microsoft.EntityFrameworkCore.Design` `10.0.10` no projeto da API para vencer a dependência transitiva `8.0.0` trazida por `AspNetCore.HealthChecks.UI` `8.0.1`. | Alta |

---

### 1.2 Arquitetura Backend (ASP.NET Core / .NET 10)

- **Thin Controller** ([OkrController.cs](backend/MetalGroup.API/Controllers/v1/OkrController.cs)): herda de [ApiController.cs](backend/MetalGroup.API/Controllers/Shared/ApiController.cs), que implementa `IActionFilter` para hidratar o `CurrentUserContext` a partir das claims do JWT antes de cada action. Usa injeção por método (`[FromServices]`) para cada Use Case.
- **Multi-tenancy por claim JWT**: nenhum payload recebe `IdPlatformCustomer`. O escopo é aplicado nos repositórios (`ScopedQuery` / `DetailedQuery`), com fallback `IsPlatformManager` para leitura global interna. Em `POST /cycles`, a ausência da claim retorna `403 NO_PERMISSION`.
- **RBAC em dois níveis**:
  - Leitura (`GET /cycles`, `GET /Okr`, `GET /Okr/{id}`): 7 papéis (`ReadRoles`, incluindo `customer_employee` e `customer_employee_leader`).
  - Criação de ciclo (`POST /cycles`): 5 papéis (`CreateCycleRoles`, excluindo colaboradores e líderes).
- **Result Pattern + Catálogo de Erros** ([OkrErrors.cs](backend/MetalGroup.Infra.CrossCutting/Results/Okr/OkrErrors.cs)): regras de negócio retornam `Result<T>.Failure(...)` com `Tag` estável (ex.: `OKR_CYCLE_NAME_ALREADY_EXISTS`), mensagem em português e `HttpStatusCode`, sem usar exceções para fluxo esperado.
- **AutoMapper centralizado** ([DomainToOkrDTOMappingProfile.cs](backend/MetalGroup.ApplicationService/Mappings/DomainToOkrDTOMappingProfile.cs)): projeta entidades para DTOs, ordena `KeyResults` por `Code`, ordena `PartialTargets` por `MonthNumber` e filtra defensivamente participantes não excluídos.
- **Unit of Work dedicado** ([OkrUnitOfWork.cs](backend/MetalGroup.Infra.Data/UnitOfWorks/OkrUnitOfWork.cs)): agrupa `IOkrCycleRepository`, `IOkrObjectiveRepository` e `IEmployeeRepository` sobre o mesmo `ApplicationDbContext`, controlando `BeginTransactionAsync` / `CommitAsync` na escrita.

---

### 1.3 Arquitetura Frontend (React / TypeScript)

O módulo foi estruturado em **4 camadas** para permitir migração incremental fase a fase (F1 → F7) sem quebrar a UI:

1. **Client HTTP** ([okrService.ts](frontend/src/services/modules/okr/okrService.ts)): encapsula os 4 endpoints reais da F1 via Axios (`api.get`/`api.post`), tipados com `OkrApiResponse<T>`.
2. **Fachada + Mappers** ([services/index.ts](frontend/src/pages/Okr/services/index.ts) + [models/mappers.ts](frontend/src/pages/Okr/models/mappers.ts)): desembrulha `data.value`, normaliza `null → undefined` para os modelos de tela e aplica `okrSimulationService.apply(...)` em cada leitura.
3. **Camada de Overlay Local** ([okrSimulationService.ts](frontend/src/pages/Okr/services/okrSimulationService.ts)): persiste em `localStorage` (`okr-simulation-v1`) as mutações das fases ainda sem backend (KRs adicionados, participantes, metas parciais, check-ins, tarefas) indexadas pelos IDs reais retornados pela API, recalculando `progress` e `confidence` no cliente ([progress.ts](frontend/src/pages/Okr/utils/progress.ts)).
4. **Hooks de Tela** ([useOkrBoard.ts](frontend/src/pages/Okr/hooks/useOkrBoard.ts), [useOkrCycles.ts](frontend/src/pages/Okr/hooks/useOkrCycles.ts), [useOkrKeyResult.ts](frontend/src/pages/Okr/hooks/useOkrKeyResult.ts), [useOkrLeaderDashboard.ts](frontend/src/pages/Okr/hooks/useOkrLeaderDashboard.ts)): orquestram estado, recarga (`refreshKey`), tratamento de erros e agregações client-side ([aggregations.ts](frontend/src/pages/Okr/utils/aggregations.ts)) enquanto F5 não existe.

---

## 2. Fluxo End-to-End (SQL Server ↔ ASP.NET Core ↔ Testes ↔ React/TypeScript)

### 2.1 Fluxo de Leitura e Escrita em Runtime

```mermaid
sequenceDiagram
    autonumber
    actor UI as React / TypeScript (frontend)
    participant Facade as okrObjectiveService + mappers
    participant Sim as okrSimulationService (localStorage)
    participant Ctrl as OkrController + ApiController (JWT Filter)
    participant UC as UseCase + AutoMapper
    participant Repo as OkrObjectiveRepository (EF Core)
    participant DB as SQL Server

    UI->>Facade: useOkrBoard() -> list({ cycle, idCompanyArea? })
    Facade->>Ctrl: GET /api/v1/Okr?cycle=2026+Q3 (Bearer JWT)
    Note over Ctrl: IActionFilter hidrata CurrentUserContext<br/>(UserId, IdPlatformCustomer, Roles, IdEmployee)
    Ctrl->>Ctrl: [Authorize(Roles = ReadRoles)] + Model Binding
    Ctrl->>UC: IGetOkrObjectivesUseCase.GetAsync(filter)
    UC->>Repo: DetailedQuery() + filtros dinâmicos + OrderBy(Code)
    Note over Repo: AsNoTracking().AsSplitQuery()<br/>+ Filtered Includes (DeletedAt == null)<br/>+ Tenant Scope (IdPlatformCustomer)
    Repo->>DB: Múltiplos SELECTs (evita explosão cartesiana)<br/>usando IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code
    DB-->>Repo: Grafo de OkrObjective + KRs + Participantes + PartialTargets
    Repo-->>UC: IReadOnlyList<OkrObjective>
    UC->>UC: AutoMapper (ordena KRs por Code, PartialTargets por MonthNumber)
    UC-->>Ctrl: Result<IReadOnlyList<GetOkrObjectiveResponseDTO>>
    Ctrl-->>Facade: 200 OK { value: [...], isSuccess: true, timestamp, timestampUtc }
    Facade->>Facade: Desembrulha data.value + toObjective (null -> undefined)
    Facade->>Sim: okrSimulationService.apply(objective)
    Note over Sim: Mescla check-ins, tasks, KRs e metas parciais<br/>locais (F3-F6) e recalcula progress/confidence
    Sim-->>UI: OkrObjectiveDetail[] pronto para renderização
```

### 2.2 Contrato HTTP e Tratamento de Erros entre API e Front

> [!WARNING]
> O client React precisa tratar **quatro** formatos/comportamentos distintos da API:
> 1. **Sucesso (`200` / `201`)**: envelope `Result<T>` com payload em `value`, `isSuccess`, `timestamp` (Brasília) e `timestampUtc` (UTC).
> 2. **Erro de negócio (`400` / `403` / `404`)**: `ResponseProblem` com `{ errors: string[], statusCode: "BadRequest", success: false, tag: "OKR_..." }` — `statusCode` vem como **string** por causa do `JsonStringEnumConverter` global.
> 3. **Erro de Model Binding / JSON (`400`)**: `ValidationProblemDetails` padrão do ASP.NET Core, com chaves em **PascalCase** (`Cycle`, `IdCompany`) ou `"$"` quando falta propriedade obrigatória na desserialização.
> 4. **Corpo vazio (`401` / `404` de rota)**: sem token ou `GET /api/v1/Okr/{id}` com `id` não-GUID (barrado pela constraint `{id:guid}` antes do controller).

### 2.3 Fluxo dos Testes Automatizados

```mermaid
flowchart LR
    T["xUnit Test Suite<br/>(MetalGroup.ApplicationService.Tests/Okr)"]
    M["Moq<br/>Mock&lt;IOkrUnitOfWork&gt;<br/>Mock&lt;IOkrCycleRepository&gt;<br/>Mock&lt;IOkrObjectiveRepository&gt;"]
    RM["RealMapper.Create()<br/>(AutoMapper real — DomainToOkrDTOMappingProfile)"]
    CTX["CurrentUserContext<br/>(UserId + IdPlatformCustomer injetados)"]
    UC["Use Cases reais<br/>(CreateOkrCycle, GetOkrCycles,<br/>GetOkrObjectives, GetOkrObjective)"]
    FA["FluentAssertions<br/>Result.IsSuccess / Errors / Order / Verify(CommitAsync)"]

    T --> M & RM & CTX
    M & RM & CTX --> UC
    UC --> FA
```

- **Cobertura no backend**: **4 classes de teste**, **19 casos executados** (16 `[Fact]` + 1 `[Theory]` com 3 `[InlineData]` em [CreateOkrCycleUseCaseTests.cs](backend/MetalGroup.ApplicationService.Tests/Okr/CreateOkrCycleUseCaseTests.cs)).
- **O que é validado automaticamente**:
  - [CreateOkrCycleUseCaseTests.cs](backend/MetalGroup.ApplicationService.Tests/Okr/CreateOkrCycleUseCaseTests.cs) (9 casos): criação `Open`, `trim()`, rejeição de nome vazio, 3 combinações de período ausente, período invertido, nome duplicado, ausência de `IdPlatformCustomer` (`NO_PERMISSION`) e garantia de `CommitAsync` 1x.
  - [GetOkrCyclesUseCaseTests.cs](backend/MetalGroup.ApplicationService.Tests/Okr/GetOkrCyclesUseCaseTests.cs) (2 casos): mapeamento da lista e lista vazia.
  - [GetOkrObjectivesUseCaseTests.cs](backend/MetalGroup.ApplicationService.Tests/Okr/GetOkrObjectivesUseCaseTests.cs) (6 casos): mapeamento de ciclo/progresso, `Owner` (`FullName` + `EmployeeJobPosition.Name`), ordenação de `KeyResults` por `Code`, ordenação de `PartialTargets` por `MonthNumber`, lista vazia e repasse intacto de filtros.
  - [GetOkrObjectiveUseCaseTests.cs](backend/MetalGroup.ApplicationService.Tests/Okr/GetOkrObjectiveUseCaseTests.cs) (2 casos): detalhe com KRs aninhados e `404 OKR_OBJECTIVE_NOT_FOUND`.

---

## 3. Trade-offs Conferidos no Código

> [!TIP]
> Todos os trade-offs abaixo podem ser conferidos diretamente nos arquivos linkados deste repositório.

| Tema | Escolha feita | Benefício | Custo / Risco (Trade-off) | Onde conferir |
|---|---|---|---|---|
| **Split Query vs. Single Query** | `AsSplitQuery()` com 5 coleções/navegações filtradas | Elimina explosão cartesiana ao carregar Objetivos + KRs + Participantes + PartialTargets | Múltiplos round-trips ao SQL Server e sem snapshot transacional único entre as queries | [OkrObjectiveRepository.cs](backend/MetalGroup.Infra.Data/Repositories/OkrObjectiveRepository.cs) |
| **Ciclo entidade com filtro por `Name`** | FK `IdOkrCycle`, mas `GET /Okr?cycle=` filtra por `OkrCycle.Name` | Mantém o contrato string-based do front sem quebrar URLs ou seletores | Renomear ciclo muda o filtro externo; exige join e depende de collation CI do SQL Server | [OkrObjectiveRepository.cs](backend/MetalGroup.Infra.Data/Repositories/OkrObjectiveRepository.cs), [OkrCycleConfiguration.cs](backend/MetalGroup.Infra.Data/EntitiesConfigurations/OkrCycleConfiguration.cs) |
| **PartialTargets sem `MonthNumber` no DTO** | Banco normalizado `(IdOkrKeyResult, MonthNumber, Value)`, mas DTO retorna `decimal[]` | Contrato idêntico ao array de 12 posições esperado pelo gráfico | Com menos de 12 meses salvos, o array chega sem indicar qual mês é qual — front cai para interpolação | [DomainToOkrDTOMappingProfile.cs](backend/MetalGroup.ApplicationService/Mappings/DomainToOkrDTOMappingProfile.cs), [mappers.ts](frontend/src/pages/Okr/models/mappers.ts) |
| **Duas chamadas em `useOkrBoard`** | Carrega todos os objetivos do ciclo para agregar o painel lateral + chamada filtrada pela entidade | Entrega as 4 abas funcionando hoje sem depender dos endpoints de agregação (F5) | Tráfego duplicado e agregação em memória no browser até F5 entrar | [useOkrBoard.ts](frontend/src/pages/Okr/hooks/useOkrBoard.ts) |
| **Overlay em `localStorage`** | Mescla escrita local (F3–F7) por cima da leitura real (F1) e recalcula `progress`/`confidence` no cliente | Permite validar UX completa e integrar F1 imediatamente | Fonte de verdade dividida até F4 | [okrSimulationService.ts](frontend/src/pages/Okr/services/okrSimulationService.ts) |
| **Testes de Use Case com Repositório Mockado** | `Moq` nos repositórios + `RealMapper.Create()` no AutoMapper | Execução em ms, valida mapeamento real e regras de aplicação isoladamente | Não testa queries EF Core (`AsSplitQuery`, filtered includes, tenant filter no LINQ) nem `CHECK` constraints no SQL Server; sem testes automatizados no front OKR | [Tests/Okr/](backend/MetalGroup.ApplicationService.Tests/Okr) |
| **Duplo Soft Delete (`Inactive` + `DeletedAt`)** | `Inactive` para produto + `DeletedAt` técnico nos repositórios | Preserva padrão técnico do codebase e permite link direto para OKR inativado (`GetById`) | Risco de esquecer `!x.Inactive` em futuras queries (F2–F5) | [OkrObjectiveConfiguration.cs](backend/MetalGroup.Infra.Data/EntitiesConfigurations/OkrObjectiveConfiguration.cs), [OkrObjectiveRepository.cs](backend/MetalGroup.Infra.Data/Repositories/OkrObjectiveRepository.cs) |
| **Regras de domínio adiadas (F2–F7)** | Banco não impõe `KR participant ⊆ Objective participants` nem soma de pesos = 100 | Evita FK composta complexa e mantém schema desacoplado | Integridade depende 100% da camada de aplicação futura | [okr-data-model.md](docs/okr-data-model.md) |
| **Índices com GUID sem `FILLFACTOR`** | `IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code` sem `FILLFACTOR` customizado | Evita otimização prematura com tabelas vazias e elimina `SORT` na listagem | Sob alto volume de escrita, pode exigir `FILLFACTOR 70–80` para mitigar page splits | [OkrObjectiveConfiguration.cs](backend/MetalGroup.Infra.Data/EntitiesConfigurations/OkrObjectiveConfiguration.cs) |
| **Assimetria de RBAC em Lookups legados** | Leitura de OKR libera `customer_employee`, mas `CompanyGroup/autocomplete` bloqueia (`403`) | Reutiliza lookups existentes sem alterar módulos legados na F1 | Na F2, exigirá ajuste de permissão ou lookup dedicado se colaboradores criarem OKRs | [OkrController.cs](backend/MetalGroup.API/Controllers/v1/OkrController.cs), [okr-frontend-api.md](docs/okr-frontend-api.md) |
| **3 envelopes de erro + 200/401/404 vazio** | `Result<T>`, `ResponseProblem` (`statusCode` string) e `ValidationProblemDetails` | Consistência com o restante da `corehr-api` | Error handler no front precisa tratar `tag`, chaves PascalCase/`"$"` e corpo vazio | [ApiController.cs](backend/MetalGroup.API/Controllers/Shared/ApiController.cs), [okr-frontend-api.md](docs/okr-frontend-api.md) |

---

## 4. Documentação de Apoio

- [Modelo de Dados e Decisões de Schema](docs/okr-data-model.md)
- [Contrato de API para o Front-end (F1)](docs/okr-frontend-api.md)
- [Roadmap de Implementação — Fundação e Endpoints de Leitura](docs/roadmaps/20260902_okr-backend-foundation-and-read-endpoints-roadmap.md)
- [Script SQL Server Idempotente (DDL EF Core 10)](docs/sql/dev-okr-migration-idempotent.sql)
