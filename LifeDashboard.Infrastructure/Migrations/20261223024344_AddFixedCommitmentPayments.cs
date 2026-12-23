using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LifeDashboard.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddFixedCommitmentPayments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "FixedCommitmentId",
                table: "Transactions",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "FixedCommitmentMonth",
                table: "Transactions",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "AccountId",
                table: "FixedCommitments",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_FixedCommitmentId_FixedCommitmentMonth",
                table: "Transactions",
                columns: new[] { "FixedCommitmentId", "FixedCommitmentMonth" },
                unique: true,
                filter: "[FixedCommitmentId] IS NOT NULL AND [IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_FixedCommitments_AccountId",
                table: "FixedCommitments",
                column: "AccountId");

            migrationBuilder.AddForeignKey(
                name: "FK_FixedCommitments_Accounts_AccountId",
                table: "FixedCommitments",
                column: "AccountId",
                principalTable: "Accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Transactions_FixedCommitments_FixedCommitmentId",
                table: "Transactions",
                column: "FixedCommitmentId",
                principalTable: "FixedCommitments",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_FixedCommitments_Accounts_AccountId",
                table: "FixedCommitments");

            migrationBuilder.DropForeignKey(
                name: "FK_Transactions_FixedCommitments_FixedCommitmentId",
                table: "Transactions");

            migrationBuilder.DropIndex(
                name: "IX_Transactions_FixedCommitmentId_FixedCommitmentMonth",
                table: "Transactions");

            migrationBuilder.DropIndex(
                name: "IX_FixedCommitments_AccountId",
                table: "FixedCommitments");

            migrationBuilder.DropColumn(
                name: "FixedCommitmentId",
                table: "Transactions");

            migrationBuilder.DropColumn(
                name: "FixedCommitmentMonth",
                table: "Transactions");

            migrationBuilder.DropColumn(
                name: "AccountId",
                table: "FixedCommitments");
        }
    }
}
