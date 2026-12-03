using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LifeDashboard.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUserOnboarding : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "UserOnboardings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryInitializationStatus = table.Column<int>(type: "int", nullable: false),
                    CategoryCatalogVersion = table.Column<int>(type: "int", nullable: true),
                    StartedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CompletedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastAttemptAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserOnboardings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserOnboardings_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserOnboardings_UserId",
                table: "UserOnboardings",
                column: "UserId",
                unique: true);

            migrationBuilder.Sql(
                """
                INSERT INTO [UserOnboardings]
                    (
                        [Id],
                        [UserId],
                        [CategoryInitializationStatus],
                        [CategoryCatalogVersion],
                        [StartedAtUtc],
                        [CompletedAtUtc],
                        [LastAttemptAtUtc],
                        [UpdatedAtUtc]
                    )
                SELECT
                    NEWID(),
                    u.[Id],
                    1,
                    NULL,
                    NULL,
                    NULL,
                    NULL,
                    SYSUTCDATETIME()
                FROM [Users] AS u
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM [UserOnboardings] AS onboarding
                    WHERE onboarding.[UserId] = u.[Id]
                );
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserOnboardings");
        }
    }
}
