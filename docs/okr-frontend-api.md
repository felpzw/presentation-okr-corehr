# OKR — Contrato de API para o front

> **Para quem é este documento:** o time de front que hoje roda o módulo `/okr` contra a
> simulação em `localStorage` (`src/pages/Okr/services/`). Ele descreve **o que já existe
> de backend real**, com payloads exatos, e o que continua simulado.
>
> **Estado do backend:** fases **F0 (fundação) e F1 (ciclos + leitura de objetivos)** do
> roadmap de produto estão implementadas na branch `feature/okr` do `corehr-api`.
> F2 a F7 (escrita de objetivo, key results, check-ins, agregações, tarefas, lembretes)
> **não existem** — os métodos correspondentes do `okrService` devem continuar no mock.
>
> Referências no backend: [okr-data-model.md](okr-data-model.md) (schema) e
> [roadmaps/20260902_okr-backend-foundation-and-read-endpoints-roadmap.md](roadmaps/20260902_okr-backend-foundation-and-read-endpoints-roadmap.md)
> (implementação).
>
> Última atualização: 2026-09-05 — contrato verificado endpoint a endpoint contra a
> implementação (47 checagens de HTTP: envelopes, permissões, binding de filtros e
> serialização de enums/datas), além dos 19 testes de unidade do módulo.

---

## 1. Resumo em uma tela

| Método do `okrService` | Endpoint real | Situação |
|---|---|---|
| `getCycles` | `GET /api/v1/Okr/cycles` | ✅ **Pronto** |
| `createCycle` | `POST /api/v1/Okr/cycles` | ✅ **Pronto** (mudou o payload — ver §4.2) |
| `getObjectives` | `GET /api/v1/Okr` | ✅ **Pronto** (mudaram os nomes dos filtros — ver §4.3) |
| `getById` | `GET /api/v1/Okr/{id}` | ✅ **Pronto** |
| `create` / `update` / `delete` | — | ❌ F2 |
| `addKeyResult`, `getKeyResult`, `savePartialTargets`, `addKeyResultParticipant`, `removeKeyResultParticipant`, `searchObjectiveParticipants` | — | ❌ F3 |
| `createCheckin`, `getKeyResultSeries` | — | ❌ F4 |
| `getCollaborators`, `getReports`, `getTeams`, `getCompanies`, `getLeaderDashboard` | — | ❌ F5 |
| `createTask`, `updateTaskStatus` | — | ❌ F6 |
| `remindCheckin` | — | ❌ F7 |
| `getCurrentUser` | — | Não haverá endpoint: a identidade sai das claims do token (`IdEmployee`) |

**Consequência prática:** dá para plugar hoje o **seletor de ciclo**, a **criação de ciclo**
e a **leitura dos boards** das quatro abas. Todo o resto — inclusive check-in, tarefas e
Painel do Líder — segue no mock.

**Aviso operacional:** as oito tabelas nascem vazias e **não existe endpoint de escrita de
objetivo**. Depois de aplicar a migration `20260902174947_AddOkrModuleTables`,
`GET /api/v1/Okr` responde `200` com `value: []` até que a F2 exista (ou até alguém inserir dados direto no
banco). Ou seja: F1 é integrável, mas só mostra tela vazia sem carga manual.

---

## 2. Convenções gerais

| Item | Valor |
|---|---|
| Base | `/api/v1/Okr` — o roteamento do ASP.NET é **case-insensitive**, então `/api/v1/okr` também resolve |
| Autenticação | `Authorization: Bearer <jwt>` em todos os endpoints; sem token → `401` |
| Contratante (tenant) | Vem da claim `IdPlatformCustomer`. **Não** se envia contratante em nenhum payload — toda query já é escopada. Token de `platform_manager_*` **sem** essa claim enxerga todos os contratantes (uso interno; não é o caso do front) |
| Identidade | Vem das claims (`IdEmployee`, `Id` do usuário). Não existe `getCurrentUser` na API |
| Enums | Trafegam como **string** no corpo (`JsonStringEnumConverter` global). Em query string aceita-se o nome (`level=Team`) ou o número (`level=1`) |
| Datas | `DateTime` sem offset: `"2026-01-01T00:00:00"`. A fração de segundo é **variável** — o serializador corta zeros à direita, então vem `"…T09:12:44"` quando não há fração e até 7 casas quando há. Não presuma largura fixa ao parsear |
| Propriedades | camelCase |
| Fuso | `timestamp` do envelope e a auditoria (`createdAt`/`updatedAt`) são gravados no fuso de Brasília; `timestampUtc` é o mesmo instante em UTC |
| Swagger | Publicado apenas em LOCAL e DEV (desligado em STG/PRD) |

### 2.1 Envelope de sucesso

Todo endpoint devolve o `Result<T>` do projeto — o dado útil está em **`value`**:

```json
{
  "errors": [],
  "value": { "...": "conteúdo do endpoint" },
  "isSuccess": true,
  "isFailure": false,
  "timestamp": "2026-09-02T14:49:47.1234567",
  "timestampUtc": "2026-09-02T17:49:47.1234567Z"
}
```

Em listagens, `value` é o array. A simulação devolve o array cru, então a fachada
`okrService` precisa desembrulhar:

```ts
// ilustrativo — adaptar ao client HTTP do projeto
const { data } = await api.get<ApiResult<GetOkrCycleResponse[]>>('/api/v1/Okr/cycles')
return data.value ?? []
```

### 2.2 Envelope de erro de negócio

Erros tratados (regras de negócio) **não** usam o mesmo formato do sucesso:

```json
{
  "errors": ["Já existe um ciclo de metas com este nome"],
  "statusCode": "BadRequest",
  "success": false,
  "tag": "OKR_CYCLE_NAME_ALREADY_EXISTS"
}
```

Pontos de atenção:

- `statusCode` vem como **string** (`"BadRequest"`, `"NotFound"`, `"Forbidden"`), não como
  número — efeito colateral do conversor global de enums. O status HTTP real está no
  response.
- `tag` é o código estável para tratamento programático; `errors[0]` é a mensagem já em
  português, pronta para exibição.

### 2.3 Erro de validação de model binding

Parâmetro obrigatório ausente ou mal formatado é barrado **antes** do use case e retorna o
`ValidationProblemDetails` padrão do ASP.NET — formato diferente dos dois acima. Cai aqui
`GET /api/v1/Okr` sem `cycle`, um GUID inválido em filtro de query (`idCompany=abc`) e um
corpo de `POST /cycles` sem `name`:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "Cycle": ["The Cycle field is required."] }
}
```

O dicionário `errors` é indexado pelo **nome da propriedade em PascalCase** (`Cycle`,
`IdCompany`), não em camelCase. Quando a falha é na desserialização do corpo, a chave vira
`"$"` e a mensagem é a do `System.Text.Json`:

```json
{
  "errors": {
    "$": ["JSON deserialization for type '…CreateOkrCycleRequestDTO' was missing required properties including: 'name'."],
    "request": ["The request field is required."]
  }
}
```

Duas situações **não** caem em nenhum dos três formatos e respondem com **corpo vazio**:
`401` (sem token) e `404` de rota não casada — é o caso de `GET /api/v1/Okr/{id}` com um `id`
que não é GUID, barrado pela constraint de rota (ver §4.4).

O tratamento de erro do front precisa cobrir os **três** formatos, mais o corpo vazio.

### 2.4 Catálogo de erros do módulo

| `tag` | HTTP | Mensagem | Onde ocorre |
|---|---|---|---|
| `NO_PERMISSION` | 403 | Você não possui permissão para realizar esta ação | `POST /cycles` com token sem claim de contratante (na prática, só `platform_manager_admin`) |
| `OKR_CYCLE_NAME_REQUIRED` | 400 | O nome do ciclo de metas é obrigatório | `POST /cycles` |
| `OKR_CYCLE_PERIOD_REQUIRED` | 400 | As datas de início e fim do ciclo de metas são obrigatórias | `POST /cycles` — `startDate`/`endDate` ausentes no corpo |
| `OKR_CYCLE_INVALID_PERIOD` | 400 | A data final do ciclo de metas deve ser maior ou igual à data inicial | `POST /cycles` |
| `OKR_CYCLE_NAME_ALREADY_EXISTS` | 400 | Já existe um ciclo de metas com este nome | `POST /cycles` |
| `OKR_OBJECTIVE_NOT_FOUND` | 404 | Objetivo não encontrado | `GET /{id}` |
| `OKR_CYCLE_NOT_FOUND` | 404 | Ciclo de metas não encontrado | Reservado (ainda não disparado por nenhum endpoint) |

---

## 3. Permissões

| Endpoint | Papéis aceitos |
|---|---|
| Leitura (`GET /cycles`, `GET`, `GET /{id}`) | `platform_manager_admin`, `customer_manager`, `customer_hr_manager`, `customer_hr_leader`, `customer_hr_analyst`, `customer_employee_leader`, `customer_employee` |
| `POST /cycles` | `platform_manager_admin`, `customer_manager`, `customer_hr_manager`, `customer_hr_leader`, `customer_hr_analyst` |

Os papéis de leitura são exatamente os sete que a rota `/okr` do front já libera. **Criar
ciclo é mais restrito**: `customer_employee_leader` e `customer_employee` recebem `403` —
o botão de novo ciclo precisa ser escondido para esses dois papéis.

`platform_manager_admin` passa na checagem de papel do `POST /cycles`, mas o token dele não
carrega `IdPlatformCustomer` e o use case devolve `403` `NO_PERMISSION` — criar ciclo é, na
prática, exclusivo de usuários de contratante.

Não há ainda permissionamento fino de escrita (quem cria OKR de empresa, de time ou de
terceiros) — isso é F7.

---

## 4. Endpoints implementados

### 4.1 `GET /api/v1/Okr/cycles` — listar ciclos

Sem parâmetros. Retorna todos os ciclos **não excluídos** do contratante, ordenados por
`startDate` decrescente e depois por `name`. Não há filtro por status: ciclos `Closed`
também vêm na lista.

```json
{
  "errors": [],
  "value": [
    {
      "id": "6f1c3b0e-9d2a-4c11-b4a1-1a2b3c4d5e6f",
      "code": 12,
      "name": "2026 Q3",
      "startDate": "2026-07-01T00:00:00",
      "endDate": "2026-09-30T00:00:00",
      "status": "Open"
    }
  ],
  "isSuccess": true,
  "isFailure": false,
  "timestamp": "2026-09-02T14:49:47.1234567",
  "timestampUtc": "2026-09-02T17:49:47.1234567Z"
}
```

**Mudança em relação à simulação:** o mock trata ciclo como **string**. Agora o ciclo é
entidade e o endpoint devolve **objeto**. O rótulo que o front usa em toda a tela (e no
filtro `cycle` da listagem de objetivos) é o campo **`name`** — é ele que casa com o campo
`cycle` do objetivo. Ou seja, o seletor de ciclo pode continuar operando por string,
mapeando `cycles.map(c => c.name)`, mas vale guardar o `id` porque os endpoints futuros
(fechamento de ciclo, validação de período) vão pedir GUID.

`status` (`OkrCycleStatusEnum`): `Open` | `Closed`. Hoje todo ciclo nasce `Open` e não há
endpoint para fechar.

### 4.2 `POST /api/v1/Okr/cycles` — criar ciclo

```jsonc
// Request
{
  "name": "2026 Q4",
  "startDate": "2026-10-01T00:00:00",
  "endDate": "2026-12-31T00:00:00"
}
```

Resposta **201** com o mesmo objeto de ciclo da §4.1 dentro de `value` (já com `id`, `code`
e `status: "Open"`).

Regras aplicadas no servidor:

| Situação | Resultado |
|---|---|
| Sem claim de contratante | `403` `NO_PERMISSION` |
| `name` ausente do corpo | `400` `ValidationProblemDetails` com a chave `"$"` (§2.3) |
| `name` vazio ou só espaços | `400` `OKR_CYCLE_NAME_REQUIRED` |
| `startDate` ou `endDate` ausente do corpo | `400` `OKR_CYCLE_PERIOD_REQUIRED` |
| `endDate < startDate` | `400` `OKR_CYCLE_INVALID_PERIOD` |
| Já existe ciclo com o mesmo nome no contratante | `400` `OKR_CYCLE_NAME_ALREADY_EXISTS` |
| Válido | Ciclo criado com `name` já com `trim()` e `status = Open` |

**Mudança em relação à simulação:** o `NewCycleModal` hoje cria ciclo só com o rótulo.
Agora **`startDate` e `endDate` são obrigatórios** — omiti-los devolve `400`
`OKR_CYCLE_PERIOD_REQUIRED`, e o banco ainda reforça o período com
`CHECK (EndDate >= StartDate)`. O modal precisa ganhar os dois campos de data. A unicidade
do nome é por contratante e usa a collation do SQL Server — no padrão do ambiente ela é
case-insensitive, então `"2026 q4"` colide com `"2026 Q4"`.

### 4.3 `GET /api/v1/Okr` — listar objetivos do ciclo

Query string:

| Parâmetro | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `cycle` | string | **Sim** | O **nome** do ciclo (`"2026 Q3"`). Ausente → `400` de validação (§2.3) |
| `level` | enum | Não | `Individual` \| `Team` \| `Company` |
| `idEmployeeOwner` | GUID | Não | Aba Colaboradores / Home |
| `idCompanyArea` | GUID | Não | Aba Times — o "time" do front é `CompanyArea` |
| `idCompany` | GUID | Não | Aba Empresas |

> **Nomes diferentes do documento de produto.** O roadmap do front previa
> `ownerId` / `teamId` / `companyId`; a API usa a convenção do repositório:
> `idEmployeeOwner` / `idCompanyArea` / `idCompany`.

Exemplo: `GET /api/v1/Okr?cycle=2026%20Q3&level=Team&idCompanyArea=<guid>`

Os filtros são combinados com **E** e um `cycle` que não existe devolve `200` com
`value: []` — não `404`.

Comportamento fixo (não parametrizável):

- filtra `inactive = false`;
- filtra registros excluídos (soft delete) em objetivos, key results e participantes;
- ordena objetivos por `code` e os key results aninhados por `code`;
- metas parciais vêm ordenadas por mês.

Resposta (`value` é o array de objetivos):

```json
{
  "id": "0b8b6d2e-1f3a-4a77-9b0c-2f4e6a8c0d11",
  "code": 7,
  "title": "Aumentar a retenção de talentos",
  "description": "Reduzir o turnover voluntário no trimestre",
  "type": "Objective",
  "level": "Team",
  "status": "Active",
  "progress": 62.50,
  "weight": 100,
  "confidence": "AtRisk",
  "periodType": "Quarter",
  "startDate": "2026-07-01T00:00:00",
  "endDate": "2026-09-30T00:00:00",
  "owner": {
    "idEmployee": "aa11bb22-cc33-dd44-ee55-ff6677889900",
    "name": "Ana Souza",
    "role": "Gerente de RH"
  },
  "team": { "id": "1c2d3e4f-5a6b-7c8d-9e0f-112233445566", "name": "Recursos Humanos" },
  "company": {
    "id": "9f8e7d6c-5b4a-3928-1706-abcdefabcdef",
    "name": "CoreHR Matriz",
    "internalType": "HeadOffice"
  },
  "parent": {
    "id": "77665544-3322-1100-ffee-ddccbbaa9988",
    "title": "Ser o melhor lugar para trabalhar",
    "level": "Company"
  },
  "participants": [
    { "idEmployee": "aa11bb22-cc33-dd44-ee55-ff6677889900", "name": "Ana Souza", "role": "Gerente de RH" }
  ],
  "cycle": "2026 Q3",
  "inactive": false,
  "keyResults": [
    {
      "id": "3a3a3a3a-1111-2222-3333-444444444444",
      "code": 15,
      "title": "Reduzir turnover voluntário para 8%",
      "metricType": "Percentage",
      "startValue": 12.0000,
      "targetValue": 8.0000,
      "currentValue": 9.5000,
      "unit": "%",
      "weight": 50,
      "progress": 62.50,
      "status": "Active",
      "confidence": "AtRisk",
      "perspective": "Perspectiva",
      "owner": { "idEmployee": "…", "name": "Bruno Lima", "role": "Analista de RH" },
      "participants": [],
      "partialTargets": [11.0, 10.5, 10.0, 9.5, 9.0, 8.5, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0],
      "updatedAt": "2026-08-30T09:12:44"
    }
  ]
}
```

### 4.4 `GET /api/v1/Okr/{id}` — objetivo por id

Mesmo objeto da §4.3 (um objeto em `value`, não um array), com os key results aninhados.

| Situação | Resposta |
|---|---|
| `id` não é um GUID | `404` **com corpo vazio** — a rota é `{id:guid}` e a requisição nem chega ao controller |
| GUID válido, inexistente ou de outro contratante | `404` `OKR_OBJECTIVE_NOT_FOUND` (envelope de erro da §2.2) |

**Diferença deliberada em relação à listagem:** o detalhe **não** filtra `inactive`. Um
objetivo logicamente excluído continua abrindo por link direto — a listagem é que o esconde.
Se a tela precisar sinalizar isso, o campo `inactive` vem no payload.

---

## 5. Contrato de tipos × modelo do front

Enums, com todos os valores possíveis:

| Enum | Valores |
|---|---|
| `type` (`OkrObjectiveTypeEnum`) | `Objective`, `Project` |
| `level` (`OkrObjectiveLevelEnum`) | `Individual`, `Team`, `Company` |
| `status` (`OkrStatusEnum`, objetivo e KR) | `Draft`, `Active`, `Completed`, `Cancelled` |
| `confidence` (`OkrConfidenceEnum`) | `OnTrack`, `AtRisk`, `Behind` — nulável |
| `periodType` (`OkrPeriodTypeEnum`) | `Quarter`, `Semester`, `Year`, `Custom` |
| `metricType` (`OkrKeyResultMetricTypeEnum`) | `Number`, `Percentage`, `Currency`, `Hours`, `Binary` |
| `status` do ciclo (`OkrCycleStatusEnum`) | `Open`, `Closed` |
| `internalType` da empresa (`CompanyInternalTypeEnum`) | `Unspecified`, `CorporateGroup`, `HeadOffice`, `Subsidiary`, `BusinessUnit` |
| `status` da tarefa (`OkrTaskStatusEnum`) | `Todo`, `Doing`, `Done` — **ainda sem endpoint** (F6) |

Os enums carregam rótulos em português no backend (`Individual`/`Time`/`Empresa`,
`Rascunho`/`Ativo`/…), mas eles **não trafegam no payload** — só aparecem no Swagger. O
JSON traz sempre o nome em inglês do valor; a tradução para exibição continua sendo do front.

### 5.1 Divergências que exigem ajuste no front

| # | Divergência | O que fazer |
|---|---|---|
| 1 | **`owner.avatarUrl` não existe.** `OkrOwnerDTO` expõe apenas `idEmployee`, `name`, `role` (o `role` vem do cargo — `EmployeeJobPosition.Name`) | Manter o campo opcional no modelo e resolver o avatar por outra via (iniciais ou endpoint de foto do colaborador) |
| 2 | **Key result não traz `checkins[]` nem `tasks[]`.** As tabelas existem, mas nada é lido ainda | O drawer do KR continua no mock para essas duas listas até F4/F6 |
| 3 | **Key result ganhou `code`** (int sequencial), campo que o modelo do front não tem | Adicionar como opcional; é o critério de ordenação dos KRs |
| 4 | **`partialTargets` pode vir com menos de 12 posições.** É um array dos valores existentes ordenados por mês, **sem o número do mês junto** — se só os meses 1 e 3 estiverem salvos, chegam 2 valores | Manter a regra 7 do front (só usar como "Planejado" quando houver 12 valores; senão interpolar). Ao consumir F3, avaliar pedir o mês junto do valor |
| 5 | **`cycle` no objetivo continua string**, mas ciclo virou entidade | Nada muda na leitura; o `id` do ciclo passa a existir para uso futuro |
| 6 | **`progress` e `confidence` são colunas persistidas**, e hoje **nenhum use case as escreve** | Enquanto não houver F4, os valores lidos vêm de quem inseriu o dado. `utils/progress.ts` continua sendo a fonte prática de verdade no front |
| 7 | **Ciclo exige período** na criação (`OKR_CYCLE_PERIOD_REQUIRED` se faltar) | Adicionar `startDate` / `endDate` no `NewCycleModal` |
| 8 | **Filtros renomeados** (`idEmployeeOwner`, `idCompanyArea`, `idCompany`) | Ajustar a montagem da query no `okrService` |

### 5.2 Regras do front que o backend **ainda não** garante

Estas continuam valendo só no cliente — o servidor não valida nada disso hoje:

- cálculo de progresso do KR e do objetivo, e derivação de confiança (regras 1–3);
- check-in sobrescrevendo a confiança do KR (regra 4);
- alinhamento por nível e mesmo ciclo (regra 5);
- participante de KR ⊆ participantes do objetivo (regra 6) — o banco não impõe, é regra de
  aplicação prevista para F3;
- série mensal Planejado × Realizado (regra 7);
- todo o Painel do Líder, incluindo a janela de 7 dias (regra 8).

O que o backend **já** garante — verificado no schema e nos endpoints: escopo de contratante
em toda query, exclusão de registros apagados (`DeletedAt`), filtro `inactive = false` na
listagem, ordenação de objetivos e de key results por `code` e das metas parciais por mês,
`weight` e `progress` dentro das faixas (`CHECK` de 1–100 e 0–100), período com fim ≥ início
(`CHECK` em ciclo e em objetivo) e nome de ciclo único por contratante (índice único
`UQ_OkrCycle_IdPlatformCustomer_Name`, filtrado por `DeletedAt IS NULL`).

---

## 6. Lookups já existentes (para quando a F2 chegar)

Estes endpoints **já existem** na API e são os que o formulário de criação/edição de
objetivo vai usar. Ambos devolvem o envelope `Result<T>`:

| Endpoint | Retorno | Uso no OKR |
|---|---|---|
| `GET /api/v1/Employee/autocomplete/{searchText}` | `EmployeeDTO[]` — `id`, `code`, `firstName`, `lastName`, `fullName`, `document`, `employmentDate`, `admissionTime`, `employeeJobPosition` | Responsável e participantes. Mínimo de **2 caracteres**, senão erro de negócio |
| `GET /api/v1/CompanyGroup/autocomplete/{searchText}` | `CompanyGroupDTO[]` — `{ company, companyArea }` | Time e empresa |

**Gotcha de permissão:** os dois lookups são mais restritos que a leitura de OKR. O de
colaborador aceita os sete papéis de leitura; o de `CompanyGroup` **não aceita
`customer_employee`** — esse papel lê OKR normalmente, mas recebe `403` ao buscar time ou
empresa. Se a tela de F2 for aberta para colaborador, o seletor de time/empresa precisa de
outra fonte ou de um ajuste de papel no backend.

**Gotcha de formato do segundo:** o autocomplete devolve o **nó do organograma**, que é o par
empresa + área. O OKR, porém, guarda `idCompanyArea` **ou** `idCompany`, nunca o par. Ao
selecionar um item, o front precisa extrair `companyArea.id` (para `level = Team`) ou
`company.id` (para `level = Company`) — e não o id do grupo.

Não existe endpoint dedicado para "candidatos a OKR superior": até F2, isso sai de
`GET /api/v1/Okr?cycle=…&level=…` filtrando no cliente.

---

## 7. Decisões de produto já fechadas pelo backend

Respondendo à Parte 3 do documento do front — todas implementadas no schema:

| # | Pergunta | Decisão no backend |
|---|---|---|
| 1 | Ciclo é entidade ou string? | **Entidade** `OkrCycle`, com `name` fazendo o papel do rótulo. O contrato da API segue string no campo `cycle` do objetivo |
| 2 | `code` por contratante ou por contratante + ciclo? | **Nenhum dos dois**: `int IDENTITY` global da tabela, como `Employee` e `Company`. É único e crescente, mas **não reinicia** por contratante nem por ciclo — serve para ordenar, não como "número do OKR do cliente" |
| 3 | Exclusão soft ou física? | **Soft**, em dois níveis: `inactive` (exclusão de produto, exposta no payload) e `DeletedAt` (soft delete técnico, invisível para o front) |
| 4 | Peso do objetivo fixo ou distribuído? | Coluna persistida com `CHECK` de 1 a 100. **Não há** validação de "soma 100 por dono/ciclo" — o board pode continuar exibindo o texto, mas ninguém valida |
| 5 | Confiança derivada, declarada ou ambas? | Coluna nulável em objetivo e KR, preparada para as duas origens (como o front faz hoje). O motor que a escreve é F4 |
| 6 | Hierarquia de liderados | Em aberto — F5. A liderança continuará saindo de `Company.IdLeaderEmployee` / `CompanyArea.IdLeaderEmployee` via `CompanyGroup` |
| 7 | Quem faz check-in | Em aberto — F4 |
| 8 | `perspective` do KR | Mantido como string nulável (`varchar(100)`), sem semântica inventada. Se for resquício, é coluna a remover |

---

## 8. Checklist de integração da F1

1. Aplicar a migration `20260902174947_AddOkrModuleTables` no ambiente alvo.
2. Criar em `src/services/modules/okr/okrService.ts` o client real; manter
   `src/pages/Okr/services/index.ts` como fachada, trocando **só o corpo** dos quatro
   métodos prontos (`getCycles`, `createCycle`, `getObjectives`, `getById`) e deixando os
   demais no `mockData.ts`.
3. Desembrulhar `value` e cobrir os três formatos de erro **mais o corpo vazio** de `401` e
   do `404` de rota (§2.1–2.3).
4. Adaptar o seletor de ciclo: a lista agora é de objetos; o rótulo é `name`.
5. Incluir `startDate` e `endDate` no `NewCycleModal` — sem eles a criação falha com
   `OKR_CYCLE_PERIOD_REQUIRED`.
6. Renomear os filtros da listagem para `idEmployeeOwner` / `idCompanyArea` / `idCompany`.
7. Esconder a criação de ciclo para `customer_employee` e `customer_employee_leader` (403).
8. Tratar os campos ausentes no contrato real: `owner.avatarUrl`, `checkins`, `tasks`.
9. Lembrar que, sem F2, os boards só terão dados se alguém inserir objetivos no banco.
