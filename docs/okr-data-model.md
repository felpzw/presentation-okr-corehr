# OKR — Modelo de Dados (novas tabelas)

> Documento de apoio à revisão do schema criado pela migration
> `20260902174947_AddOkrModuleTables`. Toda tabela abaixo é **nova** — o módulo de OKR
> não tinha nenhuma estrutura de banco antes desta entrega.
>
> Referência de implementação: `docs/roadmaps/20260902_okr-backend-foundation-and-read-endpoints-roadmap.md`.

---

## 1. Visão geral

Oito tabelas, criadas em uma única migration. O agregado é o **objetivo**: ele pertence a
um ciclo, tem key results, e cada key result tem participantes, metas parciais, check-ins e
tarefas.

```
OkrCycle
  └── OkrObjective ──── OkrObjectiveParticipant
        └── OkrKeyResult ──── OkrKeyResultParticipant
              ├── OkrKeyResultPartialTarget
              ├── OkrCheckin
              └── OkrTask
```

| Tabela | Prevista no roadmap original | Observação |
|---|---|---|
| `OkrCycle` | Sim | Ciclo virou entidade (decisão 1 da §3 do documento de produto) |
| `OkrObjective` | Sim | |
| `OkrObjectiveParticipant` | Sim | |
| `OkrKeyResult` | Sim | |
| `OkrKeyResultParticipant` | Sim | |
| `OkrCheckin` | Sim | Imutável — sem soft delete |
| `OkrTask` | Sim | |
| `OkrKeyResultPartialTarget` | **Não** | Tabela adicional — ver §4 |

Convenções herdadas do restante do schema: `Id` GUID, `Code` `int IDENTITY` legível,
auditoria `CreatedAt` / `UpdatedAt` / `IdUserOfCreation` e soft delete
`DeletedAt` / `IdUserOfDeletion`. Enums persistidos como `int` e trafegados como string
no JSON (`JsonStringEnumConverter` global).

---

## 2. Tabelas

### 2.1 `OkrCycle`

Ciclo de metas do contratante. Substitui a string livre que o front usava (`"2026"`,
`"2026 Q3"`) — o campo `Name` continua sendo esse rótulo, então o contrato da API não muda.

| Coluna | Tipo | Nulo | Observação |
|---|---|---|---|
| `Id` | `uniqueidentifier` | Não | PK |
| `Code` | `int IDENTITY` | Não | Sequencial legível |
| `IdPlatformCustomer` | `uniqueidentifier` | Não | FK `PlatformCustomer` — escopo de tenant |
| `Name` | `varchar(100)` | Não | Rótulo do ciclo |
| `StartDate` | `datetime2` | Não | |
| `EndDate` | `datetime2` | Não | |
| `Status` | `int` | Não | `OkrCycleStatusEnum`: `Open` = 0, `Closed` = 1 |
| `CreatedAt` / `UpdatedAt` | `datetime2` | Não | |
| `IdUserOfCreation` | `varchar(450)` | Não | FK `AspNetUsers` |
| `DeletedAt` | `datetime2` | Sim | Soft delete |
| `IdUserOfDeletion` | `varchar(450)` | Sim | FK `AspNetUsers` |

**Índices e constraints**

| Nome | Tipo | Definição |
|---|---|---|
| `UQ_OkrCycle_IdPlatformCustomer_Name` | Único filtrado | `(IdPlatformCustomer, Name)` WHERE `DeletedAt IS NULL` |
| `CK_OkrCycle_Period` | Check | `EndDate >= StartDate` |

---

### 2.2 `OkrObjective`

| Coluna | Tipo | Nulo | Observação |
|---|---|---|---|
| `Id` | `uniqueidentifier` | Não | PK |
| `Code` | `int IDENTITY` | Não | Ordenação das listagens |
| `IdPlatformCustomer` | `uniqueidentifier` | Não | Escopo de tenant |
| `IdOkrCycle` | `uniqueidentifier` | Não | FK `OkrCycle` |
| `Title` | `varchar(200)` | Não | |
| `Description` | `varchar(max)` | Sim | |
| `Type` | `int` | Não | `OkrObjectiveTypeEnum`: `Objective` = 0, `Project` = 1 |
| `Level` | `int` | Não | `OkrObjectiveLevelEnum`: `Individual` = 0, `Team` = 1, `Company` = 2 |
| `Status` | `int` | Não | `OkrStatusEnum`: `Draft` = 0, `Active` = 1, `Completed` = 2, `Cancelled` = 3 |
| `Progress` | `decimal(5,2)` | Não | Derivado — persistido pelo servidor |
| `Weight` | `int` | Não | |
| `Confidence` | `int` | Sim | `OkrConfidenceEnum`: `OnTrack` = 0, `AtRisk` = 1, `Behind` = 2 |
| `PeriodType` | `int` | Não | `OkrPeriodTypeEnum`: `Quarter` = 0, `Semester` = 1, `Year` = 2, `Custom` = 3 |
| `StartDate` / `EndDate` | `datetime2` | Não | |
| `IdEmployeeOwner` | `uniqueidentifier` | Sim | FK `Employee` — obrigatório para `Individual` (regra de aplicação) |
| `IdCompanyArea` | `uniqueidentifier` | Sim | FK `CompanyArea` — o "time" do front |
| `IdCompany` | `uniqueidentifier` | Sim | FK `Company` — a "empresa" do front, com `InternalType` |
| `IdParentOkrObjective` | `uniqueidentifier` | Sim | Auto-relacionamento — OKR superior |
| `Inactive` | `bit` | Não | Default `0` — exclusão lógica de produto |
| `CreatedAt` / `UpdatedAt` | `datetime2` | Não | |
| `IdUserOfCreation` | `varchar(450)` | Não | |
| `DeletedAt` / `IdUserOfDeletion` | — | Sim | Soft delete técnico |

**Índices e constraints**

| Nome | Tipo | Definição | Motivo |
|---|---|---|---|
| `IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code` | Filtrado | `(IdOkrCycle, IdPlatformCustomer, Code)` WHERE `DeletedAt IS NULL` | Query principal: listagem por ciclo, escopada por tenant, ordenada por `Code` |
| `IX_OkrObjective_IdEmployeeOwner` | Filtrado | `(IdEmployeeOwner)` WHERE não nulo e `DeletedAt IS NULL` | Aba Colaboradores e futuras agregações por dono |
| `IX_OkrObjective_IdCompanyArea` | Filtrado | `(IdCompanyArea)` WHERE não nulo e `DeletedAt IS NULL` | Aba Times + índice de FK |
| `IX_OkrObjective_IdCompany` | Filtrado | `(IdCompany)` WHERE não nulo e `DeletedAt IS NULL` | Aba Empresas + índice de FK |
| `IX_OkrObjective_IdParentOkrObjective` | Filtrado | `(IdParentOkrObjective)` WHERE não nulo | Alinhamento e propagação para filhos |
| `CK_OkrObjective_Weight_Range` | Check | `Weight BETWEEN 1 AND 100` | |
| `CK_OkrObjective_Progress_Range` | Check | `Progress BETWEEN 0 AND 100` | |
| `CK_OkrObjective_Period` | Check | `EndDate >= StartDate` | |

`IdOkrCycle` lidera o índice composto por ser a coluna de menor densidade entre as duas
igualdades (há muito mais ciclos no total do que contratantes); `Code` fecha o índice para
atender ao `ORDER BY` sem sort adicional.

---

### 2.3 `OkrObjectiveParticipant`

Universo de pessoas que podem participar dos key results do objetivo.

| Coluna | Tipo | Nulo |
|---|---|---|
| `Id` | `uniqueidentifier` | Não |
| `IdOkrObjective` | `uniqueidentifier` | Não |
| `IdEmployee` | `uniqueidentifier` | Não |
| `CreatedAt` | `datetime2` | Não |
| `IdUserOfCreation` | `varchar(450)` | Não |
| `DeletedAt` / `IdUserOfDeletion` | — | Sim |

| Nome | Tipo | Definição |
|---|---|---|
| `UQ_OkrObjectiveParticipant_IdOkrObjective_IdEmployee` | Único filtrado | `(IdOkrObjective, IdEmployee)` WHERE `DeletedAt IS NULL` |
| `IX_OkrObjectiveParticipant_IdEmployee` | Simples | `(IdEmployee)` — índice de FK |

---

### 2.4 `OkrKeyResult`

| Coluna | Tipo | Nulo | Observação |
|---|---|---|---|
| `Id` | `uniqueidentifier` | Não | PK |
| `Code` | `int IDENTITY` | Não | Ordenação dentro do objetivo |
| `IdOkrObjective` | `uniqueidentifier` | Não | FK |
| `Title` | `varchar(200)` | Não | |
| `MetricType` | `int` | Não | `OkrKeyResultMetricTypeEnum`: `Number` = 0, `Percentage` = 1, `Currency` = 2, `Hours` = 3, `Binary` = 4 |
| `StartValue` / `TargetValue` / `CurrentValue` | `decimal(18,4)` | Não | |
| `Unit` | `varchar(20)` | Sim | |
| `Weight` | `int` | Não | Pondera o progresso do objetivo |
| `Progress` | `decimal(5,2)` | Não | Derivado |
| `Status` | `int` | Não | `OkrStatusEnum` |
| `Confidence` | `int` | Sim | Derivada do progresso ou sobrescrita pelo último check-in |
| `Perspective` | `varchar(100)` | Sim | Ver §5, decisão 8 |
| `IdEmployeeOwner` | `uniqueidentifier` | Sim | FK `Employee` |
| `CreatedAt` / `UpdatedAt` | `datetime2` | Não | |
| `IdUserOfCreation` | `varchar(450)` | Não | |
| `DeletedAt` / `IdUserOfDeletion` | — | Sim | |

| Nome | Tipo | Definição |
|---|---|---|
| `IX_OkrKeyResult_IdOkrObjective_Code` | Filtrado | `(IdOkrObjective, Code)` WHERE `DeletedAt IS NULL` |
| `IX_OkrKeyResult_IdEmployeeOwner` | Filtrado | `(IdEmployeeOwner)` WHERE não nulo e `DeletedAt IS NULL` |
| `CK_OkrKeyResult_Weight_Range` | Check | `Weight BETWEEN 1 AND 100` |
| `CK_OkrKeyResult_Progress_Range` | Check | `Progress BETWEEN 0 AND 100` |

---

### 2.5 `OkrKeyResultParticipant`

Mesma forma de `OkrObjectiveParticipant`, apontando para `OkrKeyResult`.

| Nome | Tipo | Definição |
|---|---|---|
| `UQ_OkrKeyResultParticipant_IdOkrKeyResult_IdEmployee` | Único filtrado | `(IdOkrKeyResult, IdEmployee)` WHERE `DeletedAt IS NULL` |
| `IX_OkrKeyResultParticipant_IdEmployee` | Simples | `(IdEmployee)` |

A regra "participante de key result ⊆ participantes do objetivo" é de aplicação — o banco
não a impõe, porque exigiria FK composta com o objetivo.

---

### 2.6 `OkrKeyResultPartialTarget`

Metas mensais planejadas do key result — os 12 valores acumulados que alimentam a linha
"Planejado" do gráfico.

| Coluna | Tipo | Nulo |
|---|---|---|
| `Id` | `uniqueidentifier` | Não |
| `IdOkrKeyResult` | `uniqueidentifier` | Não |
| `MonthNumber` | `int` | Não |
| `Value` | `decimal(18,4)` | Não |

| Nome | Tipo | Definição |
|---|---|---|
| `UQ_OkrKeyResultPartialTarget_IdOkrKeyResult_MonthNumber` | Único | `(IdOkrKeyResult, MonthNumber)` |
| `CK_OkrKeyResultPartialTarget_MonthNumber` | Check | `MonthNumber BETWEEN 1 AND 12` |

---

### 2.7 `OkrCheckin`

Histórico imutável. Não tem `DeletedAt`, `UpdatedAt` nem update — cada check-in é um fato.

| Coluna | Tipo | Nulo | Observação |
|---|---|---|---|
| `Id` | `uniqueidentifier` | Não | PK |
| `IdOkrKeyResult` | `uniqueidentifier` | Não | FK |
| `Value` | `decimal(18,4)` | Não | |
| `Confidence` | `int` | Não | Perspectiva declarada |
| `Comment` | `varchar(max)` | Sim | |
| `IdEmployeeAuthor` | `uniqueidentifier` | Não | FK `Employee` |
| `CreatedAt` | `datetime2` | Não | |
| `IdUserOfCreation` | `varchar(450)` | Não | |

| Nome | Tipo | Definição | Motivo |
|---|---|---|---|
| `IX_OkrCheckin_IdOkrKeyResult_CreatedAt` | Composto | `(IdOkrKeyResult, CreatedAt)` | Igualdade primeiro, data depois: atende "último check-in", série mensal e janela de 7 dias do Painel do Líder |
| `IX_OkrCheckin_IdEmployeeAuthor` | Simples | `(IdEmployeeAuthor)` | Índice de FK |

---

### 2.8 `OkrTask`

| Coluna | Tipo | Nulo | Observação |
|---|---|---|---|
| `Id` | `uniqueidentifier` | Não | PK |
| `Code` | `int IDENTITY` | Não | |
| `IdOkrKeyResult` | `uniqueidentifier` | Não | FK |
| `Title` | `varchar(200)` | Não | |
| `Status` | `int` | Não | `OkrTaskStatusEnum`: `Todo` = 0, `Doing` = 1, `Done` = 2 |
| `IdEmployeeAssignee` | `uniqueidentifier` | Sim | FK `Employee` |
| `DueDate` | `datetime2` | Sim | |
| `CreatedAt` / `UpdatedAt` | `datetime2` | Não | |
| `IdUserOfCreation` | `varchar(450)` | Não | |
| `DeletedAt` / `IdUserOfDeletion` | — | Sim | |

| Nome | Tipo | Definição |
|---|---|---|
| `IX_OkrTask_IdOkrKeyResult_Status` | Filtrado | `(IdOkrKeyResult, Status)` WHERE `DeletedAt IS NULL` |
| `IX_OkrTask_IdEmployeeAssignee` | Filtrado | `(IdEmployeeAssignee)` WHERE não nulo e `DeletedAt IS NULL` |

---

## 3. Vínculos com o cadastro existente

| Conceito do front | Tabela do CoreHR | Coluna |
|---|---|---|
| Responsável / participante | `Employee` | `IdEmployeeOwner`, `IdEmployee`, `IdEmployeeAuthor`, `IdEmployeeAssignee` |
| Time / área | `CompanyArea` | `OkrObjective.IdCompanyArea` |
| Empresa / unidade | `Company` | `OkrObjective.IdCompany` |
| Contratante | `PlatformCustomer` | `IdPlatformCustomer` em `OkrCycle` e `OkrObjective` |

O front chama de "time" o que o organograma modela como `CompanyArea`, e de "empresa" o
que ele modela como `Company` (que já carrega o `InternalType` exposto no card do
objetivo). `CompanyGroup` é o nó que liga empresa e área no organograma — ele continua
sendo a fonte para resolver hierarquia e liderança, mas o OKR aponta direto para a entidade
concreta, porque o objetivo pertence a uma área **ou** a uma empresa, nunca ao par.

Todas as FKs usam `OnDelete(NoAction)`, como no restante do schema.

---

## 4. `OkrKeyResultPartialTarget` — a tabela fora do plano original

O roadmap de produto listava sete entidades para a F0 e tratava `partialTargets` como um
atributo do key result (array de 12 valores). Optou-se por uma tabela filha em vez de
colunas `Month01..Month12` ou JSON porque:

- o número de pontos é uma decisão de produto (hoje 12 meses; um ciclo trimestral pode
  querer 3), e a tabela não trava esse formato;
- a série "Planejado × Realizado" cruza meta parcial com check-in por mês — com tabela, é
  um join; com JSON ou colunas fixas, é processamento em memória;
- o `UNIQUE (IdOkrKeyResult, MonthNumber)` impede duplicidade de mês, o que um array não
  garante.

O contrato da API não muda: o endpoint continua recebendo e devolvendo `partialTargets`
como array ordenado por mês.

---

## 5. Decisões tomadas e o que ainda depende de você

As oito decisões pendentes da §3 do documento de produto foram resolvidas com o valor que
melhor se encaixa no schema e nos padrões existentes. **Todas continuam reversíveis** —
mas as marcadas com "⚠" ficariam mais caras de mudar depois que houver dado em produção.

| # | Decisão | O que foi feito | Reversibilidade |
|---|---|---|---|
| 1 | Ciclo é entidade ou string? | ⚠ Entidade `OkrCycle`, com `Name` servindo de rótulo. A API recebe e devolve `cycle` como string, então o front não muda | Baixa depois de haver dado |
| 2 | `code` sequencial por contratante ou por contratante + ciclo? | `int IDENTITY` global, como `Employee`, `Company` e `EmployeeOneOnOneMeeting` já fazem. O número é único e crescente, mas não reinicia por contratante | Média — exigiria coluna calculada ou tabela de sequência |
| 3 | Exclusão soft ou física? | ⚠ Soft. `Inactive` para a exclusão de produto (o que o front já esperava) e `DeletedAt`/`IdUserOfDeletion` para o soft delete técnico do repositório | Alta |
| 4 | Peso do objetivo fixo ou distribuído? | Coluna `Weight` persistida, `CHECK` entre 1 e 100. Nenhuma validação de "soma 100 por dono/ciclo" foi implementada | Alta |
| 5 | Confiança derivada, declarada ou ambas? | Coluna `Confidence` nulável no objetivo e no key result, para receber tanto a derivada quanto a declarada no check-in — como o front faz hoje | Alta |
| 6 | Hierarquia de liderados: organograma ou gestor direto? | Nada implementado ainda (é F5). O schema não fecha a porta: a liderança continua vindo de `Company.IdLeaderEmployee` / `CompanyArea.IdLeaderEmployee` via `CompanyGroup`, como no módulo de 1:1 | Alta |
| 7 | Quem faz check-in? | Nada implementado ainda (é F4) | Alta |
| 8 | `perspective` do key result é campo real ou resquício? | Mantido como `varchar(100)` nulável, honrando o contrato sem inventar semântica. Se for resquício, é uma coluna a remover | Alta |

Se alguma dessas leituras estiver errada — principalmente 1, 2 e 3 — vale corrigir **antes**
do merge para `staging`, enquanto ainda é uma migration só.

---

## 6. Impacto de escrita

Nenhuma tabela existente foi alterada. A migration é aditiva: oito `CREATE TABLE` e os
índices acima, sem `ALTER` em objetos legados e sem backfill. O rollback (`Down`) derruba
apenas as tabelas novas.

Não foi definido `FILLFACTOR` em nenhum índice. Os índices líderes por GUID
(`IX_OkrObjective_IdOkrCycle_...`, `IX_OkrKeyResult_IdOkrObjective_Code`) são candidatos a
`FILLFACTOR 70–80` quando o volume justificar — hoje as tabelas estão vazias e a
fragmentação é hipotética.
