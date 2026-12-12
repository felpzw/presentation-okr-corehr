using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MetalGroup.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddOkrModuleTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "OkrCycle",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdPlatformCustomer = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "varchar(100)", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrCycle", x => x.Id);
                    table.CheckConstraint("CK_OkrCycle_Period", "[EndDate] >= [StartDate]");
                    table.ForeignKey(
                        name: "FK_OkrCycle_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrCycle_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrCycle_PlatformCustomer_IdPlatformCustomer",
                        column: x => x.IdPlatformCustomer,
                        principalTable: "PlatformCustomer",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrObjective",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdPlatformCustomer = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdOkrCycle = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Title = table.Column<string>(type: "varchar(200)", nullable: false),
                    Description = table.Column<string>(type: "varchar(max)", nullable: true),
                    Type = table.Column<int>(type: "int", nullable: false),
                    Level = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Progress = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    Weight = table.Column<int>(type: "int", nullable: false),
                    Confidence = table.Column<int>(type: "int", nullable: true),
                    PeriodType = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdEmployeeOwner = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IdCompanyArea = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IdCompany = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IdParentOkrObjective = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Inactive = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrObjective", x => x.Id);
                    table.CheckConstraint("CK_OkrObjective_Period", "[EndDate] >= [StartDate]");
                    table.CheckConstraint("CK_OkrObjective_Progress_Range", "[Progress] >= 0 AND [Progress] <= 100");
                    table.CheckConstraint("CK_OkrObjective_Weight_Range", "[Weight] >= 1 AND [Weight] <= 100");
                    table.ForeignKey(
                        name: "FK_OkrObjective_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_CompanyArea_IdCompanyArea",
                        column: x => x.IdCompanyArea,
                        principalTable: "CompanyArea",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_Company_IdCompany",
                        column: x => x.IdCompany,
                        principalTable: "Company",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_Employee_IdEmployeeOwner",
                        column: x => x.IdEmployeeOwner,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_OkrCycle_IdOkrCycle",
                        column: x => x.IdOkrCycle,
                        principalTable: "OkrCycle",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_OkrObjective_IdParentOkrObjective",
                        column: x => x.IdParentOkrObjective,
                        principalTable: "OkrObjective",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjective_PlatformCustomer_IdPlatformCustomer",
                        column: x => x.IdPlatformCustomer,
                        principalTable: "PlatformCustomer",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrKeyResult",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdOkrObjective = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Title = table.Column<string>(type: "varchar(200)", nullable: false),
                    MetricType = table.Column<int>(type: "int", nullable: false),
                    StartValue = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    TargetValue = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    CurrentValue = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    Unit = table.Column<string>(type: "varchar(20)", nullable: true),
                    Weight = table.Column<int>(type: "int", nullable: false),
                    Progress = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Confidence = table.Column<int>(type: "int", nullable: true),
                    Perspective = table.Column<string>(type: "varchar(100)", nullable: true),
                    IdEmployeeOwner = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrKeyResult", x => x.Id);
                    table.CheckConstraint("CK_OkrKeyResult_Progress_Range", "[Progress] >= 0 AND [Progress] <= 100");
                    table.CheckConstraint("CK_OkrKeyResult_Weight_Range", "[Weight] >= 1 AND [Weight] <= 100");
                    table.ForeignKey(
                        name: "FK_OkrKeyResult_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResult_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResult_Employee_IdEmployeeOwner",
                        column: x => x.IdEmployeeOwner,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResult_OkrObjective_IdOkrObjective",
                        column: x => x.IdOkrObjective,
                        principalTable: "OkrObjective",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrObjectiveParticipant",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdOkrObjective = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdEmployee = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrObjectiveParticipant", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OkrObjectiveParticipant_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjectiveParticipant_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjectiveParticipant_Employee_IdEmployee",
                        column: x => x.IdEmployee,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrObjectiveParticipant_OkrObjective_IdOkrObjective",
                        column: x => x.IdOkrObjective,
                        principalTable: "OkrObjective",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrCheckin",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdOkrKeyResult = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Value = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    Confidence = table.Column<int>(type: "int", nullable: false),
                    Comment = table.Column<string>(type: "varchar(max)", nullable: true),
                    IdEmployeeAuthor = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrCheckin", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OkrCheckin_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrCheckin_Employee_IdEmployeeAuthor",
                        column: x => x.IdEmployeeAuthor,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrCheckin_OkrKeyResult_IdOkrKeyResult",
                        column: x => x.IdOkrKeyResult,
                        principalTable: "OkrKeyResult",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrKeyResultPartialTarget",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdOkrKeyResult = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MonthNumber = table.Column<int>(type: "int", nullable: false),
                    Value = table.Column<decimal>(type: "decimal(18,4)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrKeyResultPartialTarget", x => x.Id);
                    table.CheckConstraint("CK_OkrKeyResultPartialTarget_MonthNumber", "[MonthNumber] >= 1 AND [MonthNumber] <= 12");
                    table.ForeignKey(
                        name: "FK_OkrKeyResultPartialTarget_OkrKeyResult_IdOkrKeyResult",
                        column: x => x.IdOkrKeyResult,
                        principalTable: "OkrKeyResult",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrKeyResultParticipant",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdOkrKeyResult = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IdEmployee = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrKeyResultParticipant", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OkrKeyResultParticipant_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResultParticipant_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResultParticipant_Employee_IdEmployee",
                        column: x => x.IdEmployee,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrKeyResultParticipant_OkrKeyResult_IdOkrKeyResult",
                        column: x => x.IdOkrKeyResult,
                        principalTable: "OkrKeyResult",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "OkrTask",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdOkrKeyResult = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Title = table.Column<string>(type: "varchar(200)", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    IdEmployeeAssignee = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IdUserOfCreation = table.Column<string>(type: "varchar(450)", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IdUserOfDeletion = table.Column<string>(type: "varchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OkrTask", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OkrTask_AspNetUsers_IdUserOfCreation",
                        column: x => x.IdUserOfCreation,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrTask_AspNetUsers_IdUserOfDeletion",
                        column: x => x.IdUserOfDeletion,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrTask_Employee_IdEmployeeAssignee",
                        column: x => x.IdEmployeeAssignee,
                        principalTable: "Employee",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_OkrTask_OkrKeyResult_IdOkrKeyResult",
                        column: x => x.IdOkrKeyResult,
                        principalTable: "OkrKeyResult",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_OkrCheckin_IdEmployeeAuthor",
                table: "OkrCheckin",
                column: "IdEmployeeAuthor");

            migrationBuilder.CreateIndex(
                name: "IX_OkrCheckin_IdOkrKeyResult_CreatedAt",
                table: "OkrCheckin",
                columns: new[] { "IdOkrKeyResult", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_OkrCheckin_IdUserOfCreation",
                table: "OkrCheckin",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrCycle_IdUserOfCreation",
                table: "OkrCycle",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrCycle_IdUserOfDeletion",
                table: "OkrCycle",
                column: "IdUserOfDeletion");

            migrationBuilder.CreateIndex(
                name: "UQ_OkrCycle_IdPlatformCustomer_Name",
                table: "OkrCycle",
                columns: new[] { "IdPlatformCustomer", "Name" },
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResult_IdEmployeeOwner",
                table: "OkrKeyResult",
                column: "IdEmployeeOwner",
                filter: "[IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResult_IdOkrObjective_Code",
                table: "OkrKeyResult",
                columns: new[] { "IdOkrObjective", "Code" },
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResult_IdUserOfCreation",
                table: "OkrKeyResult",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResult_IdUserOfDeletion",
                table: "OkrKeyResult",
                column: "IdUserOfDeletion");

            migrationBuilder.CreateIndex(
                name: "UQ_OkrKeyResultPartialTarget_IdOkrKeyResult_MonthNumber",
                table: "OkrKeyResultPartialTarget",
                columns: new[] { "IdOkrKeyResult", "MonthNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResultParticipant_IdEmployee",
                table: "OkrKeyResultParticipant",
                column: "IdEmployee");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResultParticipant_IdUserOfCreation",
                table: "OkrKeyResultParticipant",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrKeyResultParticipant_IdUserOfDeletion",
                table: "OkrKeyResultParticipant",
                column: "IdUserOfDeletion");

            migrationBuilder.CreateIndex(
                name: "UQ_OkrKeyResultParticipant_IdOkrKeyResult_IdEmployee",
                table: "OkrKeyResultParticipant",
                columns: new[] { "IdOkrKeyResult", "IdEmployee" },
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdCompany",
                table: "OkrObjective",
                column: "IdCompany",
                filter: "[IdCompany] IS NOT NULL AND [DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdCompanyArea",
                table: "OkrObjective",
                column: "IdCompanyArea",
                filter: "[IdCompanyArea] IS NOT NULL AND [DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdEmployeeOwner",
                table: "OkrObjective",
                column: "IdEmployeeOwner",
                filter: "[IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code",
                table: "OkrObjective",
                columns: new[] { "IdOkrCycle", "IdPlatformCustomer", "Code" },
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdParentOkrObjective",
                table: "OkrObjective",
                column: "IdParentOkrObjective",
                filter: "[IdParentOkrObjective] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdPlatformCustomer",
                table: "OkrObjective",
                column: "IdPlatformCustomer");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdUserOfCreation",
                table: "OkrObjective",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjective_IdUserOfDeletion",
                table: "OkrObjective",
                column: "IdUserOfDeletion");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjectiveParticipant_IdEmployee",
                table: "OkrObjectiveParticipant",
                column: "IdEmployee");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjectiveParticipant_IdUserOfCreation",
                table: "OkrObjectiveParticipant",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrObjectiveParticipant_IdUserOfDeletion",
                table: "OkrObjectiveParticipant",
                column: "IdUserOfDeletion");

            migrationBuilder.CreateIndex(
                name: "UQ_OkrObjectiveParticipant_IdOkrObjective_IdEmployee",
                table: "OkrObjectiveParticipant",
                columns: new[] { "IdOkrObjective", "IdEmployee" },
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrTask_IdEmployeeAssignee",
                table: "OkrTask",
                column: "IdEmployeeAssignee",
                filter: "[IdEmployeeAssignee] IS NOT NULL AND [DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrTask_IdOkrKeyResult_Status",
                table: "OkrTask",
                columns: new[] { "IdOkrKeyResult", "Status" },
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_OkrTask_IdUserOfCreation",
                table: "OkrTask",
                column: "IdUserOfCreation");

            migrationBuilder.CreateIndex(
                name: "IX_OkrTask_IdUserOfDeletion",
                table: "OkrTask",
                column: "IdUserOfDeletion");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OkrCheckin");

            migrationBuilder.DropTable(
                name: "OkrKeyResultPartialTarget");

            migrationBuilder.DropTable(
                name: "OkrKeyResultParticipant");

            migrationBuilder.DropTable(
                name: "OkrObjectiveParticipant");

            migrationBuilder.DropTable(
                name: "OkrTask");

            migrationBuilder.DropTable(
                name: "OkrKeyResult");

            migrationBuilder.DropTable(
                name: "OkrObjective");

            migrationBuilder.DropTable(
                name: "OkrCycle");
        }
    }
}
