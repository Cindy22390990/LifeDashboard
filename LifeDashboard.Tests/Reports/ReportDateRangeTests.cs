using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;
using TransactionEntity = LifeDashboard.Domain.Entities.Transaction;

namespace LifeDashboard.Tests.Reports;

public sealed class ReportDateRangeTests
{
    [Fact]
    public void CreateDateRange_month_uses_calendar_month_boundaries()
    {
        var range = ReportService.CreateDateRange(
            ReportRangeType.Month,
            new DateOnly(2026, 12, 9));

        Assert.Equal(new DateOnly(2026, 12, 1), range.StartDate);
        Assert.Equal(new DateOnly(2027, 1, 1), range.EndDate);
    }

    [Fact]
    public void CreateDateRange_year_uses_calendar_year_boundaries()
    {
        var range = ReportService.CreateDateRange(
            ReportRangeType.Year,
            new DateOnly(2026, 12, 9));

        Assert.Equal(new DateOnly(2026, 1, 1), range.StartDate);
        Assert.Equal(new DateOnly(2027, 1, 1), range.EndDate);
    }

    [Fact]
    public void CreateDateRange_half_year_includes_the_input_month_and_previous_five_months()
    {
        var range = ReportService.CreateDateRange(
            ReportRangeType.HalfYear,
            new DateOnly(2026, 12, 9));

        Assert.Equal(new DateOnly(2026, 7, 1), range.StartDate);
        Assert.Equal(new DateOnly(2027, 1, 1), range.EndDate);
    }

    [Theory]
    [InlineData(2026, 11, 30)]
    [InlineData(2026, 12, 6)]
    public void CreateDateRange_week_starts_on_monday_for_any_day_in_that_week(
        int year,
        int month,
        int day)
    {
        var range = ReportService.CreateDateRange(
            ReportRangeType.Week,
            new DateOnly(year, month, day));

        Assert.Equal(new DateOnly(2026, 11, 30), range.StartDate);
        Assert.Equal(new DateOnly(2026, 12, 7), range.EndDate);
    }

    [Fact]
    public async Task Week_range_includes_cross_month_dates_and_excludes_exclusive_end_date()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();

        var user = new User($"ReportRange-{Guid.NewGuid():N}", "test-hash");
        var account = new Account(user.Id, "Report range account", AccountType.Cashflow, 0m);
        var transactions = new[]
        {
            CreateExpense(user.Id, account.Id, 10m, new DateOnly(2026, 11, 30)),
            CreateExpense(user.Id, account.Id, 20m, new DateOnly(2026, 12, 1)),
            CreateExpense(user.Id, account.Id, 30m, new DateOnly(2026, 12, 6)),
            CreateExpense(user.Id, account.Id, 40m, new DateOnly(2026, 12, 7))
        };

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            dbContext.Accounts.Add(account);
            dbContext.Transactions.AddRange(transactions);
            await dbContext.SaveChangesAsync();
        }

        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer",
            CustomWebApplicationFactory.CreateJwt(user.Id));

        using var mondayResponse = await client.GetAsync(
            "/api/reports/range?type=Week&date=2026-11-30");
        using var sundayResponse = await client.GetAsync(
            "/api/reports/range?type=Week&date=2026-12-06");

        Assert.Equal(HttpStatusCode.OK, mondayResponse.StatusCode);
        Assert.Equal(HttpStatusCode.OK, sundayResponse.StatusCode);
        var mondayReport = await mondayResponse.Content.ReadFromJsonAsync<MonthlyReportDto>()
            ?? throw new InvalidOperationException("Monday range report response was empty.");
        var sundayReport = await sundayResponse.Content.ReadFromJsonAsync<MonthlyReportDto>()
            ?? throw new InvalidOperationException("Sunday range report response was empty.");

        AssertWeeklyReport(mondayReport);
        AssertWeeklyReport(sundayReport);
    }

    private static TransactionEntity CreateExpense(
        Guid userId,
        Guid accountId,
        decimal amount,
        DateOnly date)
    {
        return new TransactionEntity(
            userId,
            accountId,
            amount,
            TransactionType.Expense,
            "Report range test",
            date);
    }

    private static void AssertWeeklyReport(MonthlyReportDto report)
    {
        Assert.Equal(60m, report.TotalExpense);
        Assert.Collection(
            report.DailyExpenses,
            expense =>
            {
                Assert.Equal(new DateOnly(2026, 11, 30), expense.Date);
                Assert.Equal(10m, expense.Amount);
            },
            expense =>
            {
                Assert.Equal(new DateOnly(2026, 12, 1), expense.Date);
                Assert.Equal(20m, expense.Amount);
            },
            expense =>
            {
                Assert.Equal(new DateOnly(2026, 12, 6), expense.Date);
                Assert.Equal(30m, expense.Amount);
            });
    }
}
