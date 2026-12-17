using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;
using TransactionEntity = LifeDashboard.Domain.Entities.Transaction;

namespace LifeDashboard.Tests.Reports;

public sealed class AccountBalanceTrendTests
{
    [Fact]
    public async Task Week_returns_seven_data_points()
    {
        var result = await GetTrendAsync(
            ReportRangeType.Week,
            new DateOnly(2026, 12, 9),
            accountBalance: 100m);

        Assert.Equal(7, result.DataPoints.Count);
        Assert.Equal(new DateOnly(2026, 12, 7), result.DataPoints[0].Date);
        Assert.Equal(new DateOnly(2026, 12, 13), result.DataPoints[^1].Date);
    }

    [Fact]
    public async Task Month_returns_daily_data_points()
    {
        var result = await GetTrendAsync(
            ReportRangeType.Month,
            new DateOnly(2026, 12, 9),
            accountBalance: 100m);

        Assert.Equal(31, result.DataPoints.Count);
        Assert.Equal(new DateOnly(2026, 12, 1), result.DataPoints[0].Date);
        Assert.Equal(new DateOnly(2026, 12, 31), result.DataPoints[^1].Date);
    }

    [Fact]
    public async Task Year_returns_twelve_month_end_data_points()
    {
        var result = await GetTrendAsync(
            ReportRangeType.Year,
            new DateOnly(2026, 12, 9),
            accountBalance: 100m);

        Assert.Equal(12, result.DataPoints.Count);
        Assert.Equal(new DateOnly(2026, 1, 31), result.DataPoints[0].Date);
        Assert.Equal(new DateOnly(2026, 12, 31), result.DataPoints[^1].Date);
    }

    [Fact]
    public async Task Transaction_affects_historical_balance()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"Trend-{Guid.NewGuid():N}", "test-hash");
        var account = new Account(user.Id, "Trend account", AccountType.Cashflow, 1000m);
        account.CurrentBalance = 900m;
        var expense = new TransactionEntity(
            user.Id,
            account.Id,
            100m,
            TransactionType.Expense,
            "Historical expense",
            new DateOnly(2026, 12, 8));

        await SeedAsync(factory, user, [account], [expense]);

        var result = await RequestTrendAsync(
            factory,
            user,
            ReportRangeType.Week,
            new DateOnly(2026, 12, 9));

        Assert.Equal(1000m, result.DataPoints.Single(point => point.Date == new DateOnly(2026, 12, 7)).TotalBalance);
        Assert.Equal(900m, result.DataPoints.Single(point => point.Date == new DateOnly(2026, 12, 9)).TotalBalance);
    }

    [Fact]
    public async Task Transfer_does_not_duplicate_total_balance()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"TrendTransfer-{Guid.NewGuid():N}", "test-hash");
        var source = new Account(user.Id, "Source", AccountType.Cashflow, 1000m);
        var destination = new Account(user.Id, "Destination", AccountType.Saving, 1000m);
        source.CurrentBalance = 900m;
        destination.CurrentBalance = 1100m;
        var transfer = new TransactionEntity(
            user.Id,
            source.Id,
            100m,
            TransactionType.Transfer,
            "Transfer",
            new DateOnly(2026, 12, 8),
            destination.Id);

        await SeedAsync(factory, user, [source, destination], [transfer]);

        var result = await RequestTrendAsync(
            factory,
            user,
            ReportRangeType.Week,
            new DateOnly(2026, 12, 9));

        Assert.Equal(2000m, result.DataPoints.Single(point => point.Date == new DateOnly(2026, 12, 7)).TotalBalance);
        Assert.Equal(2000m, result.DataPoints.Single(point => point.Date == new DateOnly(2026, 12, 9)).TotalBalance);
    }

    [Fact]
    public async Task Deleted_account_is_excluded()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"TrendDeleted-{Guid.NewGuid():N}", "test-hash");
        var active = new Account(user.Id, "Active", AccountType.Cashflow, 100m);
        var deleted = new Account(user.Id, "Deleted", AccountType.Cashflow, 500m);
        deleted.MarkAsDeleted();

        await SeedAsync(factory, user, [active, deleted], []);

        var result = await RequestTrendAsync(
            factory,
            user,
            ReportRangeType.Week,
            new DateOnly(2026, 12, 9));

        Assert.All(result.DataPoints, point => Assert.Equal(100m, point.TotalBalance));
    }

    private static async Task<AccountBalanceTrendDto> GetTrendAsync(
        ReportRangeType type,
        DateOnly date,
        decimal accountBalance)
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"Trend-{Guid.NewGuid():N}", "test-hash");
        var account = new Account(user.Id, "Trend account", AccountType.Cashflow, accountBalance);

        await SeedAsync(factory, user, [account], []);
        return await RequestTrendAsync(factory, user, type, date);
    }

    private static async Task SeedAsync(
        CustomWebApplicationFactory factory,
        User user,
        IEnumerable<Account> accounts,
        IEnumerable<TransactionEntity> transactions)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        dbContext.Users.Add(user);
        dbContext.Accounts.AddRange(accounts);
        dbContext.Transactions.AddRange(transactions);
        await dbContext.SaveChangesAsync();
    }

    private static async Task<AccountBalanceTrendDto> RequestTrendAsync(
        CustomWebApplicationFactory factory,
        User user,
        ReportRangeType type,
        DateOnly date)
    {
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer",
            CustomWebApplicationFactory.CreateJwt(user.Id));

        using var response = await client.GetAsync(
            $"/api/reports/account-balance-trend?type={type}&date={date:yyyy-MM-dd}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<AccountBalanceTrendDto>()
            ?? throw new InvalidOperationException("Account balance trend response was empty.");
    }
}
