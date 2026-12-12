# Okr — Backend Foundation and Read Endpoints — Implementation Roadmap

## Objective

Create the persistence foundation of the OKR module and the first read endpoints, so the front-end `/okr` screen — which today runs entirely against a `localStorage` simulation — can start reading real, tenant-scoped data.

## Scope

- Created eight OKR entities, their EF Core configurations, and a single additive migration.
- Created nine OKR enums serialized as strings over the wire.
- Created the goal cycle as a first-class entity, with its name still acting as the free-text label the front-end already uses.
- Created the `OkrCycle` and `OkrObjective` repositories, the `IOkrUnitOfWork`, and the OKR AutoMapper profile.
- Created four use cases and the `OkrController` with the F1 endpoints: list cycles, create cycle, list objectives, get objective by id.
- Fixed the `dotnet ef` tooling, broken by a transitive `Microsoft.EntityFrameworkCore.Design` 8.0.0 reaching the API project.
- Documented the new tables in `docs/okr-data-model.md`.

**Out of scope:** objective write endpoints (F2), key results (F3), check-ins and the calculation engine (F4), aggregations and the leader dashboard (F5), tasks (F6), reminders and status transitions (F7).

## Domain Context

The OKR module had no backend at all. The front-end (`src/pages/Okr/`) simulates one in `services/mockData.ts` and annotates every `okrService` method with the REST endpoint it stands for. This delivery implements phases F0 and F1 of that plan.

### New tables

Eight tables, all new, all created by `20260902174947_AddOkrModuleTables`. Full column, index, and constraint listing lives in `docs/okr-data-model.md`.

| Table | Role |
|---|---|
| `OkrCycle` | Goal cycle, scoped by platform customer |
| `OkrObjective` | Objective, linked to a cycle and to an employee, company area, or company |
| `OkrObjectiveParticipant` | Pool of people allowed to take part in the objective's key results |
| `OkrKeyResult` | Key result of an objective |
| `OkrKeyResultParticipant` | Participants of a key result |
| `OkrKeyResultPartialTarget` | Monthly planned targets — one row per month |
| `OkrCheckin` | Immutable check-in history |
| `OkrTask` | Kanban task of a key result |

### Organizational links

| Front-end concept | CoreHR entity | Column |
|---|---|---|
| Owner / participant | `Employee` | `IdEmployeeOwner`, `IdEmployee`, `IdEmployeeAuthor`, `IdEmployeeAssignee` |
| Team | `CompanyArea` | `OkrObjective.IdCompanyArea` |
| Company | `Company` | `OkrObjective.IdCompany` |
| Tenant | `PlatformCustomer` | `IdPlatformCustomer` |

### Affected endpoints

| Method | Route | Front-end method |
|---|---|---|
| GET | `/api/v1/Okr/cycles` | `getCycles` |
| POST | `/api/v1/Okr/cycles` | `createCycle` |
| GET | `/api/v1/Okr` | `getObjectives` |
| GET | `/api/v1/Okr/{id}` | `getById` |

The listing filter uses repository-convention names — `cycle`, `level`, `idEmployeeOwner`, `idCompanyArea`, `idCompany` — instead of the `ownerId` / `teamId` / `companyId` sketched in the product roadmap.

## Business Rules

### Cycle creation

| Condition | Result |
|---|---|
| Caller has no `IdPlatformCustomer` claim | `NO_PERMISSION` |
| `Name` is null, empty, or whitespace | `OKR_CYCLE_NAME_REQUIRED` |
| `StartDate` or `EndDate` not informed (binds to `DateTime` default) | `OKR_CYCLE_PERIOD_REQUIRED` |
| `EndDate < StartDate` | `OKR_CYCLE_INVALID_PERIOD` |
| A non-deleted cycle with the same name already exists in the tenant | `OKR_CYCLE_NAME_ALREADY_EXISTS` |
| Otherwise | Cycle created with `Status = Open` and trimmed `Name` |

### Objective reads

| Rule | Behaviour |
|---|---|
| 1 | Every query is scoped by `IdPlatformCustomer`, falling back to `IsPlatformManager` when the claim is absent |
| 2 | `DeletedAt IS NULL` on objectives, key results, and participants |
| 3 | The listing also filters `Inactive = false`; `GetById` does not, so a logically excluded objective can still be inspected |
| 4 | Objectives are ordered by `Code`; nested key results are ordered by `Code`; partial targets are ordered by `MonthNumber` |
| 5 | `Level`, `IdEmployeeOwner`, `IdCompanyArea`, and `IdCompany` are optional filters composed onto the query |

## Files Created / Modified

| Action | File |
|---|---|
| Created | `MetalGroup.Domain/Enums/OkrCycleStatusEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrStatusEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrObjectiveTypeEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrObjectiveLevelEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrPeriodTypeEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrConfidenceEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrKeyResultMetricTypeEnum.cs` |
| Created | `MetalGroup.Domain/Enums/OkrTaskStatusEnum.cs` |
| Created | `MetalGroup.Domain/Entities/OkrCycle.cs` |
| Created | `MetalGroup.Domain/Entities/OkrObjective.cs` |
| Created | `MetalGroup.Domain/Entities/OkrObjectiveParticipant.cs` |
| Created | `MetalGroup.Domain/Entities/OkrKeyResult.cs` |
| Created | `MetalGroup.Domain/Entities/OkrKeyResultParticipant.cs` |
| Created | `MetalGroup.Domain/Entities/OkrKeyResultPartialTarget.cs` |
| Created | `MetalGroup.Domain/Entities/OkrCheckin.cs` |
| Created | `MetalGroup.Domain/Entities/OkrTask.cs` |
| Created | `MetalGroup.Domain/DTOs/Request/Okr/CreateOkrCycleRequestDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Request/Okr/FilterOkrObjectiveRequestDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/GetOkrCycleResponseDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/GetOkrObjectiveResponseDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/GetOkrKeyResultResponseDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/OkrOwnerDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/OkrTeamDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/OkrCompanyDTO.cs` |
| Created | `MetalGroup.Domain/DTOs/Response/Okr/OkrObjectiveParentDTO.cs` |
| Created | `MetalGroup.Infra.CrossCutting/Results/Okr/OkrErrors.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrCycleConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrObjectiveConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrObjectiveParticipantConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrKeyResultConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrKeyResultParticipantConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrKeyResultPartialTargetConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrCheckinConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/EntitiesConfigurations/OkrTaskConfiguration.cs` |
| Created | `MetalGroup.Infra.Data/Migrations/20260902174947_AddOkrModuleTables.cs` |
| Created | `MetalGroup.Infra.Data/Repositories/OkrCycleRepository.cs` |
| Created | `MetalGroup.Infra.Data/Repositories/OkrObjectiveRepository.cs` |
| Created | `MetalGroup.Infra.Data/Repositories/Interfaces/IOkrCycleRepository.cs` |
| Created | `MetalGroup.Infra.Data/Repositories/Interfaces/IOkrObjectiveRepository.cs` |
| Created | `MetalGroup.Infra.Data/UnitOfWorks/OkrUnitOfWork.cs` |
| Created | `MetalGroup.Infra.Data/UnitOfWorks/Interfaces/IOkrUnitOfWork.cs` |
| Created | `MetalGroup.ApplicationService/Mappings/DomainToOkrDTOMappingProfile.cs` |
| Created | `MetalGroup.ApplicationService/Interfaces/Okr/IGetOkrCyclesUseCase.cs` |
| Created | `MetalGroup.ApplicationService/Interfaces/Okr/ICreateOkrCycleUseCase.cs` |
| Created | `MetalGroup.ApplicationService/Interfaces/Okr/IGetOkrObjectivesUseCase.cs` |
| Created | `MetalGroup.ApplicationService/Interfaces/Okr/IGetOkrObjectiveUseCase.cs` |
| Created | `MetalGroup.ApplicationService/UseCases/Okr/GetOkrCyclesUseCase.cs` |
| Created | `MetalGroup.ApplicationService/UseCases/Okr/CreateOkrCycleUseCase.cs` |
| Created | `MetalGroup.ApplicationService/UseCases/Okr/GetOkrObjectivesUseCase.cs` |
| Created | `MetalGroup.ApplicationService/UseCases/Okr/GetOkrObjectiveUseCase.cs` |
| Created | `MetalGroup.API/Controllers/v1/OkrController.cs` |
| Created | `MetalGroup.ApplicationService.Tests/Okr/GetOkrCyclesUseCaseTests.cs` |
| Created | `MetalGroup.ApplicationService.Tests/Okr/CreateOkrCycleUseCaseTests.cs` |
| Created | `MetalGroup.ApplicationService.Tests/Okr/GetOkrObjectivesUseCaseTests.cs` |
| Created | `MetalGroup.ApplicationService.Tests/Okr/GetOkrObjectiveUseCaseTests.cs` |
| Created | `docs/okr-data-model.md` |
| Modified | `MetalGroup.Infra.Data/Context/ApplicationDbContext.cs` |
| Modified | `MetalGroup.Infra.IoC/DependencyResolverConfigurationExtensions.cs` |
| Modified | `MetalGroup.API/MetalGroup.API.csproj` |

## Implementation Detail

1. **Cycle as an entity with a label.** `OkrCycle.Name` holds the free text the front-end already sends (`"2026"`, `"2026 Q3"`), unique per tenant among non-deleted rows. The objective listing filters by `x.OkrCycle!.Name == filter.Cycle`, so the API contract stays string-based while the schema gains dates and a status.

2. **Derived values are persisted, not computed on read.** `Progress` and `Confidence` are columns on both `OkrObjective` and `OkrKeyResult`. F1 only reads them; F4 makes the server the source of truth that writes them.

3. **Split query on the objective graph.** `OkrObjectiveRepository.DetailedQuery` includes five collection navigations, which would produce a cartesian explosion in a single SQL statement:

```csharp
context.OkrObjective
    .AsNoTracking()
    .AsSplitQuery()
    .Include(x => x.OkrKeyResults!.Where(k => k.DeletedAt == null))
```

Filtered includes drop soft-deleted children at the database, so the mapper never sees them.

4. **Partial targets as a child table.** `partialTargets` is a 12-slot array in the front-end contract; it is stored as one row per month with `UNIQUE (IdOkrKeyResult, MonthNumber)` and mapped back to an ordered array by the profile. The API shape is unchanged.

5. **Check constraints on new domain-restricted columns.** Weight and progress ranges, month number range, and end-after-start on both `OkrCycle` and `OkrObjective`, declared through `builder.ToTable(t => t.HasCheckConstraint(...))`.

6. **EF tooling fix.** `AspNetCore.HealthChecks.UI` 8.0.1 pulls `Microsoft.EntityFrameworkCore.Design` 8.0.0 transitively into `MetalGroup.API`. Because `MetalGroup.Infra.Data` declares its own 10.0.10 reference with `PrivateAssets=all`, the 8.0.0 assembly won in the startup project and every `dotnet ef` command failed with `MissingMethodException` / `Method 'Identifier' ... does not have an implementation`. A direct 10.0.10 pin was added to `MetalGroup.API.csproj`, following the `KubernetesClient` transitive-pin pattern already documented in that file.

## Unit Tests

### New tests

| Test | Scenario |
|---|---|
| `GetOkrCyclesUseCaseTests.GetAsync_WhenCyclesExist_ShouldReturnMappedList` | Cycles are mapped with name and status |
| `GetOkrCyclesUseCaseTests.GetAsync_WhenNoCycles_ShouldReturnEmptyList` | Empty repository result |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenRequestIsValid_ShouldCreateOpenCycle` | Cycle persisted with tenant and `Open` status, committed once |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenNameHasSurroundingSpaces_ShouldPersistTrimmedName` | Name is trimmed |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenNameIsBlank_ShouldReturnNameRequired` | Blank name rejected, nothing persisted |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenEndDateIsBeforeStartDate_ShouldReturnInvalidPeriod` | Inverted period rejected |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenNameAlreadyExists_ShouldReturnNameAlreadyExists` | Duplicate name rejected |
| `CreateOkrCycleUseCaseTests.CreateAsync_WhenUserHasNoPlatformCustomer_ShouldReturnNoPermission` | Missing tenant claim rejected |
| `GetOkrObjectivesUseCaseTests.GetAsync_WhenObjectivesExist_ShouldReturnMappedList` | Cycle name and progress are mapped |
| `GetOkrObjectivesUseCaseTests.GetAsync_WhenObjectiveHasOwner_ShouldMapOwnerNameAndRole` | Owner full name and job position |
| `GetOkrObjectivesUseCaseTests.GetAsync_WhenObjectiveHasKeyResults_ShouldOrderThemByCode` | Nested key results ordered by code |
| `GetOkrObjectivesUseCaseTests.GetAsync_WhenKeyResultHasPartialTargets_ShouldOrderThemByMonth` | Partial targets ordered by month |
| `GetOkrObjectivesUseCaseTests.GetAsync_WhenNoObjectives_ShouldReturnEmptyList` | Empty repository result |
| `GetOkrObjectivesUseCaseTests.GetAsync_ShouldForwardFilterToRepository` | Filter reaches the repository unchanged |
| `GetOkrObjectiveUseCaseTests.GetByIdAsync_WhenObjectiveExists_ShouldReturnMappedObjective` | Detail returns nested key results |
| `GetOkrObjectiveUseCaseTests.GetByIdAsync_WhenObjectiveDoesNotExist_ShouldReturnNotFound` | Missing objective rejected |

### Existing tests updated

None. The suite runs at 4185 passing tests, 16 of them new.

## Design Decisions

| Decision | Reason |
|---|---|
| Cycle modelled as an entity whose `Name` is the label | Gives the cycle dates, a status, and per-tenant uniqueness without changing the string-based `cycle` field the front-end sends and receives |
| `Code` as a global `int IDENTITY` rather than per tenant | Matches `Employee`, `Company`, and `EmployeeOneOnOneMeeting`; a per-tenant sequence would need a separate mechanism for no product gain today |
| `Inactive` and `DeletedAt` coexist | `Inactive` is the product-level logical exclusion the front-end already models; `DeletedAt` is the technical soft delete every repository in this codebase filters on |
| `OkrKeyResultPartialTarget` as a child table | Keeps the number of periods open, lets the future series query join planned against actual by month, and enforces one row per month |
| Objective points at `CompanyArea` and `Company` directly, not at `CompanyGroup` | An objective belongs to an area or to a company, never to the pair; `CompanyGroup` stays the source for hierarchy resolution in F5 |
| `Perspective` kept as a nullable string | The front-end writes a literal there today; modelling it as an enum would invent semantics that product has not confirmed |
| `AsSplitQuery` on the objective graph | Five collection includes in one statement would multiply rows across key results, participants, and partial targets |
| Listing filters `Inactive`, `GetById` does not | Boards must hide excluded objectives; a direct link to one should still resolve |

## Error Messages

| Constant | Message |
|---|---|
| `OKR_CYCLE_NOT_FOUND` | Ciclo de metas não encontrado |
| `OKR_CYCLE_NAME_REQUIRED` | O nome do ciclo de metas é obrigatório |
| `OKR_CYCLE_NAME_ALREADY_EXISTS` | Já existe um ciclo de metas com este nome |
| `OKR_CYCLE_PERIOD_REQUIRED` | As datas de início e fim do ciclo de metas são obrigatórias |
| `OKR_CYCLE_INVALID_PERIOD` | A data final do ciclo de metas deve ser maior ou igual à data inicial |
| `OKR_OBJECTIVE_NOT_FOUND` | Objetivo não encontrado |
| `NO_PERMISSION` | Você não possui permissão para realizar esta ação |

## Out of Scope

- Objective create, update, and delete endpoints (F2) — the front-end has no creation UI either, since the wizard was removed.
- Key result endpoints, participants, and partial target persistence (F3).
- Check-ins, the progress and confidence calculation engine, and the monthly series (F4).
- Aggregations by owner, team, and company, and the leader dashboard (F5).
- Tasks (F6).
- Check-in reminders, objective status transitions, fine-grained write permissions, and auditing (F7).
- Employee and company group autocomplete endpoints — those already exist and were not touched.
- Seed data. The tables ship empty, so the read endpoints return empty collections until F2 exists.

## Relationship to Other Features

Follows the structure of the `EmployeeOneOnOneMeeting` module — repository with tenant scoping through `CurrentUserContext`, unit of work per aggregate, thin controller with role constants. Complements `20260816_dotnet-10-migration-roadmap.md`, whose EF Core upgrade left the transitive `Design` 8.0.0 conflict fixed here. The table inventory and the open product decisions are detailed in `docs/okr-data-model.md`.
