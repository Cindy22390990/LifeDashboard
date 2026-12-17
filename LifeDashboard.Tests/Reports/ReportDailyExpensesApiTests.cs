using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;
using TransactionEntity = LifeDashboard.Domain.Entities.Transaction;

namespace LifeDashboard.Tests.Reports;

public sealed class ReportDailyExpensesApiTests
{
    [Fact]
    public async Task Monthly_report_daily_expenses_aggregate_only_active_expenses_in_requested_month()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();

        var user = new User($"DailyExpenses-{Guid.NewGuid():N}", "test-hash");
        var account = new Account(user.Id, "Report account", AccountType.Cashflow, 0m);
        var firstDate = new DateOnly(2026, 11, 2);
        var secondDate = new DateOnly(2026, 11, 3);

        var transactions = new[]
        {
            CreateTransaction(user.Id, account.Id, 30m, TransactionType.Expense, firstDate),
            CreateTransaction(user.Id, account.Id, 45m, TransactionType.Expense, firstDate),
            CreateTransaction(user.Id, account.Id, 25m, TransactionType.Expense, secondDate),
            CreateTransaction(user.Id, account.Id, 900m, TransactionType.Income, firstDate),
            CreateTransaction(user.Id, account.Id, 800m, TransactionType.Transfer, firstDate),
            CreateTransaction(user.Id, account.Id, 700m, TransactionType.Expense, new DateOnly(2026, 12, 1))
        };
        var deletedExpense = CreateTransaction(
            user.Id,
            account.Id,
            500m,
            TransactionType.Expense,
            secondDate);
        deletedExpense.MarkAsDeleted("Excluded from daily report test.");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            dbContext.Accounts.Add(account);
            dbContext.Transactions.AddRange(transactions.Append(deletedExpense));
            await dbContext.SaveChangesAsync();
        }

        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer",
            CustomWebApplicationFactory.CreateJwt(user.Id));

        using var response = await client.GetAsync(
            "/api/reports/monthly?year=2026&month=11");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var report = await response.Content.ReadFromJsonAsync<MonthlyReportDto>();
        Assert.NotNull(report);
        Assert.Collection(
            report.DailyExpenses,
            expense =>
            {
                Assert.Equal(firstDate, expense.Date);
                Assert.Equal(75m, expense.Amount);
            },
            expense =>
            {
                Assert.Equal(secondDate, expense.Date);
                Assert.Equal(25m, expense.Amount);
            });
    }

    private static TransactionEntity CreateTransaction(
        Guid userId,
        Guid accountId,
        decimal amount,
        TransactionType type,
        DateOnly date)
    {
        return new TransactionEntity(userId, accountId, amount, type, "Report test", date);
    }
}
