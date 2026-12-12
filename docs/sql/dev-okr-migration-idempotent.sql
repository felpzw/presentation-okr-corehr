/*
    GERADO PELO EF CORE 10.0.10 - não editar manualmente.
    Migration: 20260902174947_AddOkrModuleTables
    Origem: develop @ c97e390

    Este arquivo cria somente o schema do módulo OKR e registra a migration.
    Execute antes de dev-okr-test-seed.sql.

    Observação da revisão de 2026-09-09:
    a Azure DEV contém a migration 20260813030610_FixBFPOceanPercentileTable,
    ausente no histórico Git atual. Ela não é alterada por este script, mas essa
    divergência deve ser reconciliada no repositório para futuras migrations.
*/

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrCycle] (
        [Id] uniqueidentifier NOT NULL,
        [Code] int NOT NULL IDENTITY,
        [IdPlatformCustomer] uniqueidentifier NOT NULL,
        [Name] varchar(100) NOT NULL,
        [StartDate] datetime2 NOT NULL,
        [EndDate] datetime2 NOT NULL,
        [Status] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrCycle] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_OkrCycle_Period] CHECK ([EndDate] >= [StartDate]),
        CONSTRAINT [FK_OkrCycle_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrCycle_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrCycle_PlatformCustomer_IdPlatformCustomer] FOREIGN KEY ([IdPlatformCustomer]) REFERENCES [PlatformCustomer] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrObjective] (
        [Id] uniqueidentifier NOT NULL,
        [Code] int NOT NULL IDENTITY,
        [IdPlatformCustomer] uniqueidentifier NOT NULL,
        [IdOkrCycle] uniqueidentifier NOT NULL,
        [Title] varchar(200) NOT NULL,
        [Description] varchar(max) NULL,
        [Type] int NOT NULL,
        [Level] int NOT NULL,
        [Status] int NOT NULL,
        [Progress] decimal(5,2) NOT NULL,
        [Weight] int NOT NULL,
        [Confidence] int NULL,
        [PeriodType] int NOT NULL,
        [StartDate] datetime2 NOT NULL,
        [EndDate] datetime2 NOT NULL,
        [IdEmployeeOwner] uniqueidentifier NULL,
        [IdCompanyArea] uniqueidentifier NULL,
        [IdCompany] uniqueidentifier NULL,
        [IdParentOkrObjective] uniqueidentifier NULL,
        [Inactive] bit NOT NULL DEFAULT CAST(0 AS bit),
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrObjective] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_OkrObjective_Period] CHECK ([EndDate] >= [StartDate]),
        CONSTRAINT [CK_OkrObjective_Progress_Range] CHECK ([Progress] >= 0 AND [Progress] <= 100),
        CONSTRAINT [CK_OkrObjective_Weight_Range] CHECK ([Weight] >= 1 AND [Weight] <= 100),
        CONSTRAINT [FK_OkrObjective_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrObjective_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrObjective_CompanyArea_IdCompanyArea] FOREIGN KEY ([IdCompanyArea]) REFERENCES [CompanyArea] ([Id]),
        CONSTRAINT [FK_OkrObjective_Company_IdCompany] FOREIGN KEY ([IdCompany]) REFERENCES [Company] ([Id]),
        CONSTRAINT [FK_OkrObjective_Employee_IdEmployeeOwner] FOREIGN KEY ([IdEmployeeOwner]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrObjective_OkrCycle_IdOkrCycle] FOREIGN KEY ([IdOkrCycle]) REFERENCES [OkrCycle] ([Id]),
        CONSTRAINT [FK_OkrObjective_OkrObjective_IdParentOkrObjective] FOREIGN KEY ([IdParentOkrObjective]) REFERENCES [OkrObjective] ([Id]),
        CONSTRAINT [FK_OkrObjective_PlatformCustomer_IdPlatformCustomer] FOREIGN KEY ([IdPlatformCustomer]) REFERENCES [PlatformCustomer] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrKeyResult] (
        [Id] uniqueidentifier NOT NULL,
        [Code] int NOT NULL IDENTITY,
        [IdOkrObjective] uniqueidentifier NOT NULL,
        [Title] varchar(200) NOT NULL,
        [MetricType] int NOT NULL,
        [StartValue] decimal(18,4) NOT NULL,
        [TargetValue] decimal(18,4) NOT NULL,
        [CurrentValue] decimal(18,4) NOT NULL,
        [Unit] varchar(20) NULL,
        [Weight] int NOT NULL,
        [Progress] decimal(5,2) NOT NULL,
        [Status] int NOT NULL,
        [Confidence] int NULL,
        [Perspective] varchar(100) NULL,
        [IdEmployeeOwner] uniqueidentifier NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrKeyResult] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_OkrKeyResult_Progress_Range] CHECK ([Progress] >= 0 AND [Progress] <= 100),
        CONSTRAINT [CK_OkrKeyResult_Weight_Range] CHECK ([Weight] >= 1 AND [Weight] <= 100),
        CONSTRAINT [FK_OkrKeyResult_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrKeyResult_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrKeyResult_Employee_IdEmployeeOwner] FOREIGN KEY ([IdEmployeeOwner]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrKeyResult_OkrObjective_IdOkrObjective] FOREIGN KEY ([IdOkrObjective]) REFERENCES [OkrObjective] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrObjectiveParticipant] (
        [Id] uniqueidentifier NOT NULL,
        [IdOkrObjective] uniqueidentifier NOT NULL,
        [IdEmployee] uniqueidentifier NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrObjectiveParticipant] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_OkrObjectiveParticipant_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrObjectiveParticipant_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrObjectiveParticipant_Employee_IdEmployee] FOREIGN KEY ([IdEmployee]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrObjectiveParticipant_OkrObjective_IdOkrObjective] FOREIGN KEY ([IdOkrObjective]) REFERENCES [OkrObjective] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrCheckin] (
        [Id] uniqueidentifier NOT NULL,
        [IdOkrKeyResult] uniqueidentifier NOT NULL,
        [Value] decimal(18,4) NOT NULL,
        [Confidence] int NOT NULL,
        [Comment] varchar(max) NULL,
        [IdEmployeeAuthor] uniqueidentifier NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        CONSTRAINT [PK_OkrCheckin] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_OkrCheckin_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrCheckin_Employee_IdEmployeeAuthor] FOREIGN KEY ([IdEmployeeAuthor]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrCheckin_OkrKeyResult_IdOkrKeyResult] FOREIGN KEY ([IdOkrKeyResult]) REFERENCES [OkrKeyResult] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrKeyResultPartialTarget] (
        [Id] uniqueidentifier NOT NULL,
        [IdOkrKeyResult] uniqueidentifier NOT NULL,
        [MonthNumber] int NOT NULL,
        [Value] decimal(18,4) NOT NULL,
        CONSTRAINT [PK_OkrKeyResultPartialTarget] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_OkrKeyResultPartialTarget_MonthNumber] CHECK ([MonthNumber] >= 1 AND [MonthNumber] <= 12),
        CONSTRAINT [FK_OkrKeyResultPartialTarget_OkrKeyResult_IdOkrKeyResult] FOREIGN KEY ([IdOkrKeyResult]) REFERENCES [OkrKeyResult] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrKeyResultParticipant] (
        [Id] uniqueidentifier NOT NULL,
        [IdOkrKeyResult] uniqueidentifier NOT NULL,
        [IdEmployee] uniqueidentifier NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrKeyResultParticipant] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_OkrKeyResultParticipant_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrKeyResultParticipant_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrKeyResultParticipant_Employee_IdEmployee] FOREIGN KEY ([IdEmployee]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrKeyResultParticipant_OkrKeyResult_IdOkrKeyResult] FOREIGN KEY ([IdOkrKeyResult]) REFERENCES [OkrKeyResult] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE TABLE [OkrTask] (
        [Id] uniqueidentifier NOT NULL,
        [Code] int NOT NULL IDENTITY,
        [IdOkrKeyResult] uniqueidentifier NOT NULL,
        [Title] varchar(200) NOT NULL,
        [Status] int NOT NULL,
        [IdEmployeeAssignee] uniqueidentifier NULL,
        [DueDate] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [IdUserOfCreation] varchar(450) NOT NULL,
        [DeletedAt] datetime2 NULL,
        [IdUserOfDeletion] varchar(450) NULL,
        CONSTRAINT [PK_OkrTask] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_OkrTask_AspNetUsers_IdUserOfCreation] FOREIGN KEY ([IdUserOfCreation]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrTask_AspNetUsers_IdUserOfDeletion] FOREIGN KEY ([IdUserOfDeletion]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_OkrTask_Employee_IdEmployeeAssignee] FOREIGN KEY ([IdEmployeeAssignee]) REFERENCES [Employee] ([Id]),
        CONSTRAINT [FK_OkrTask_OkrKeyResult_IdOkrKeyResult] FOREIGN KEY ([IdOkrKeyResult]) REFERENCES [OkrKeyResult] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrCheckin_IdEmployeeAuthor] ON [OkrCheckin] ([IdEmployeeAuthor]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrCheckin_IdOkrKeyResult_CreatedAt] ON [OkrCheckin] ([IdOkrKeyResult], [CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrCheckin_IdUserOfCreation] ON [OkrCheckin] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrCycle_IdUserOfCreation] ON [OkrCycle] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrCycle_IdUserOfDeletion] ON [OkrCycle] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [UQ_OkrCycle_IdPlatformCustomer_Name] ON [OkrCycle] ([IdPlatformCustomer], [Name]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrKeyResult_IdEmployeeOwner] ON [OkrKeyResult] ([IdEmployeeOwner]) WHERE [IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrKeyResult_IdOkrObjective_Code] ON [OkrKeyResult] ([IdOkrObjective], [Code]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrKeyResult_IdUserOfCreation] ON [OkrKeyResult] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrKeyResult_IdUserOfDeletion] ON [OkrKeyResult] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE UNIQUE INDEX [UQ_OkrKeyResultPartialTarget_IdOkrKeyResult_MonthNumber] ON [OkrKeyResultPartialTarget] ([IdOkrKeyResult], [MonthNumber]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrKeyResultParticipant_IdEmployee] ON [OkrKeyResultParticipant] ([IdEmployee]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrKeyResultParticipant_IdUserOfCreation] ON [OkrKeyResultParticipant] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrKeyResultParticipant_IdUserOfDeletion] ON [OkrKeyResultParticipant] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [UQ_OkrKeyResultParticipant_IdOkrKeyResult_IdEmployee] ON [OkrKeyResultParticipant] ([IdOkrKeyResult], [IdEmployee]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrObjective_IdCompany] ON [OkrObjective] ([IdCompany]) WHERE [IdCompany] IS NOT NULL AND [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrObjective_IdCompanyArea] ON [OkrObjective] ([IdCompanyArea]) WHERE [IdCompanyArea] IS NOT NULL AND [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrObjective_IdEmployeeOwner] ON [OkrObjective] ([IdEmployeeOwner]) WHERE [IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code] ON [OkrObjective] ([IdOkrCycle], [IdPlatformCustomer], [Code]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrObjective_IdParentOkrObjective] ON [OkrObjective] ([IdParentOkrObjective]) WHERE [IdParentOkrObjective] IS NOT NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjective_IdPlatformCustomer] ON [OkrObjective] ([IdPlatformCustomer]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjective_IdUserOfCreation] ON [OkrObjective] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjective_IdUserOfDeletion] ON [OkrObjective] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjectiveParticipant_IdEmployee] ON [OkrObjectiveParticipant] ([IdEmployee]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjectiveParticipant_IdUserOfCreation] ON [OkrObjectiveParticipant] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrObjectiveParticipant_IdUserOfDeletion] ON [OkrObjectiveParticipant] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [UQ_OkrObjectiveParticipant_IdOkrObjective_IdEmployee] ON [OkrObjectiveParticipant] ([IdOkrObjective], [IdEmployee]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrTask_IdEmployeeAssignee] ON [OkrTask] ([IdEmployeeAssignee]) WHERE [IdEmployeeAssignee] IS NOT NULL AND [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    EXEC(N'CREATE INDEX [IX_OkrTask_IdOkrKeyResult_Status] ON [OkrTask] ([IdOkrKeyResult], [Status]) WHERE [DeletedAt] IS NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrTask_IdUserOfCreation] ON [OkrTask] ([IdUserOfCreation]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    CREATE INDEX [IX_OkrTask_IdUserOfDeletion] ON [OkrTask] ([IdUserOfDeletion]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260902174947_AddOkrModuleTables'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260902174947_AddOkrModuleTables', N'10.0.10');
END;

COMMIT;
GO
