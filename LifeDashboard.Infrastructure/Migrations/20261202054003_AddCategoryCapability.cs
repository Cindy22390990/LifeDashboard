using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LifeDashboard.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCategoryCapability : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "SupportsExpense",
                table: "Categories",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "SupportsIncome",
                table: "Categories",
                type: "bit",
                nullable: true);

            migrationBuilder.Sql(
                """
                DECLARE @unresolvedCategoryIds nvarchar(max);

                SELECT @unresolvedCategoryIds = STUFF((
                    SELECT N', ' + CONVERT(nvarchar(36), c.Id)
                        + CASE WHEN NOT EXISTS (
                            SELECT 1
                            FROM Transactions AS t
                            WHERE t.CategoryId = c.Id
                        ) THEN N' [no transactions]' ELSE N'' END
                        + CASE WHEN EXISTS (
                            SELECT 1
                            FROM Transactions AS t
                            WHERE t.CategoryId = c.Id
                                AND t.Type NOT IN (1, 2)
                        ) THEN N' [unsupported transaction type]' ELSE N'' END
                    FROM Categories AS c
                    WHERE NOT EXISTS (
                        SELECT 1
                        FROM Transactions AS t
                        WHERE t.CategoryId = c.Id
                    )
                    OR EXISTS (
                        SELECT 1
                        FROM Transactions AS t
                        WHERE t.CategoryId = c.Id
                            AND t.Type NOT IN (1, 2)
                    )
                    FOR XML PATH(''), TYPE
                ).value('.', 'nvarchar(max)'), 1, 2, N'');

                IF @unresolvedCategoryIds IS NOT NULL
                BEGIN
                    DECLARE @errorMessage nvarchar(2048) =
                        N'Category capability backfill requires manual review: '
                        + LEFT(@unresolvedCategoryIds, 1900);
                    THROW 51000, @errorMessage, 1;
                END;

                UPDATE c
                SET SupportsExpense = CASE WHEN EXISTS (
                        SELECT 1
                        FROM Transactions AS t
                        WHERE t.CategoryId = c.Id
                            AND t.Type = 1
                    ) THEN 1 ELSE 0 END,
                    SupportsIncome = CASE WHEN EXISTS (
                        SELECT 1
                        FROM Transactions AS t
                        WHERE t.CategoryId = c.Id
                            AND t.Type = 2
                    ) THEN 1 ELSE 0 END
                FROM Categories AS c;
                """);

            migrationBuilder.AlterColumn<bool>(
                name: "SupportsExpense",
                table: "Categories",
                type: "bit",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "bit",
                oldNullable: true);

            migrationBuilder.AlterColumn<bool>(
                name: "SupportsIncome",
                table: "Categories",
                type: "bit",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "bit",
                oldNullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SupportsExpense",
                table: "Categories");

            migrationBuilder.DropColumn(
                name: "SupportsIncome",
                table: "Categories");
        }
    }
}
