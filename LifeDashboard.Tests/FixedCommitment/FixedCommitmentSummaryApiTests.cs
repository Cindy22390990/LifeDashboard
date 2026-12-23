using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.FixedCommitmentFeature;

public class FixedCommitmentSummaryApiTests
{
    [Fact]
    public async Task Summary_returns_active_commitments_total_amount_and_due_days()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("FixedCommitmentSummaryUser", "test-hash");
        var rent = new FixedCommitment(
            user.Id,
            "Rent",
            1_200m,
            CommitmentType.Rent,
            new DateOnly(2027, 1, 1),
            new DateOnly(2027, 12, 1),
            5);
        var subscription = new FixedCommitment(
            user.Id,
            "Streaming",
            390m,
            CommitmentType.Installment,
            new DateOnly(2027, 3, 1),
            null,
            10);
        var startsLater = new FixedCommitment(
            user.Id,
            "Starts later",
            800m,
            CommitmentType.Installment,
            new DateOnly(2027, 5, 1),
            null,
            15);
        var endedEarlier = new FixedCommitment(
            user.Id,
            "Ended earlier",
            600m,
            CommitmentType.Installment,
            new DateOnly(2027, 1, 1),
            new DateOnly(2027, 3, 1),
            20);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            dbContext.FixedCommitments.AddRange(rent, subscription, startsLater, endedEarlier);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var response = await client.GetAsync(
            "/api/fixed-commitments/summary?month=2027-04");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var summary = await response.Content
            .ReadFromJsonAsync<FixedCommitmentSummaryDto>();
        Assert.NotNull(summary);
        Assert.Equal("2027-04", summary.Month);
        Assert.Equal(1_590m, summary.TotalAmount);
        Assert.Equal(2, summary.Items.Count);
        Assert.Contains(summary.Items, item =>
            item.Id == rent.Id && item.Amount == 1_200m && item.DueDay == 5);
        Assert.Contains(summary.Items, item =>
            item.Id == subscription.Id && item.Amount == 390m && item.DueDay == 10);
    }

    [Fact]
    public async Task Payment_creates_expense_once_is_excluded_from_budget_and_can_be_undone()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("FixedCommitmentPaymentUser", "test-hash");
        var account = new Account(user.Id, "Bank", AccountType.Cashflow, 5_000m);
        var rent = new FixedCommitment(
            user.Id, "Rent", 1_200m, CommitmentType.Rent,
            new DateOnly(2027, 1, 1), null, 5);
        rent.SetAccount(account.Id);
        var noAccount = new FixedCommitment(
            user.Id, "Streaming", 390m, CommitmentType.Installment,
            new DateOnly(2027, 1, 1), null, 10);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.FixedCommitments.AddRange(rent, noAccount);
            await db.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));
        var date = new DateOnly(2027, 4, 5);

        async Task<(decimal Balance, decimal Uncategorized)> ReadStateAsync()
        {
            await using var scope = factory.Services.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            var budget = await scope.ServiceProvider
                .GetRequiredService<LifeDashboard.Application.Repositories.Interfaces.IBudgetRadarQueryRepository>()
                .GetExpenseSummaryAsync(
                    user.Id, new DateOnly(2027, 4, 1), new DateOnly(2027, 4, 30), date);
            var saved = await db.Accounts.FindAsync(account.Id);
            return (saved!.CurrentBalance, budget.UncategorizedExpenseTotal);
        }

        Task<FixedCommitmentSummaryDto?> ReadSummaryAsync() =>
            client.GetFromJsonAsync<FixedCommitmentSummaryDto>(
                "/api/fixed-commitments/summary?month=2027-04");

        // 繳納 → 取消 → 再繳納，確認軟刪除的交易不會擋住重新繳納。
        for (var round = 0; round < 2; round++)
        {
            var pay = await client.PostAsJsonAsync(
                $"/api/fixed-commitments/{rent.Id}/payments",
                new { paymentDate = date });
            Assert.Equal(HttpStatusCode.NoContent, pay.StatusCode);
            Assert.Equal((3_800m, 0m), await ReadStateAsync());

            var paid = await ReadSummaryAsync();
            Assert.NotNull(paid);
            Assert.Equal((1_200m, 1), (paid.PaidAmount, paid.PaidCount));
            Assert.Equal((390m, 1), (paid.PendingAmount, paid.PendingCount));

            var duplicate = await client.PostAsJsonAsync(
                $"/api/fixed-commitments/{rent.Id}/payments",
                new { paymentDate = date });
            Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);

            var undo = await client.DeleteAsync(
                $"/api/fixed-commitments/{rent.Id}/payments/2027-04");
            Assert.Equal(HttpStatusCode.NoContent, undo.StatusCode);
            Assert.Equal((5_000m, 0m), await ReadStateAsync());
            Assert.Equal(0, (await ReadSummaryAsync())!.PaidCount);
        }

        var missingAccount = await client.PostAsJsonAsync(
            $"/api/fixed-commitments/{noAccount.Id}/payments",
            new { paymentDate = date });
        Assert.Equal(HttpStatusCode.BadRequest, missingAccount.StatusCode);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(32)]
    public async Task Create_rejects_due_day_outside_one_to_thirty_one(int dueDay)
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User($"InvalidFixedCommitmentDueDay{dueDay}", "test-hash");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var response = await client.PostAsJsonAsync(
            "/api/fixed-commitments",
            new CreateFixedCommitmentDto
            {
                Name = "Invalid due day",
                MonthlyAmount = 100m,
                CommitmentType = CommitmentType.Rent,
                StartMonth = new DateOnly(2027, 4, 1),
                DueDay = dueDay
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Update_without_due_day_preserves_the_existing_value()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("LegacyFixedCommitmentUpdateUser", "test-hash");
        var commitment = new FixedCommitment(
            user.Id,
            "Rent",
            1_200m,
            CommitmentType.Rent,
            new DateOnly(2027, 1, 1),
            null,
            5);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            dbContext.FixedCommitments.Add(commitment);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var updateResponse = await client.PutAsJsonAsync(
            $"/api/fixed-commitments/{commitment.Id}",
            new
            {
                name = commitment.Name,
                monthlyAmount = commitment.MonthlyAmount,
                commitmentType = commitment.CommitmentType,
                startMonth = commitment.StartMonth,
                endMonth = commitment.EndMonth
            });

        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);
        var list = await client.GetFromJsonAsync<List<FixedCommitmentDto>>(
            "/api/fixed-commitments");
        Assert.NotNull(list);
        Assert.Equal(5, Assert.Single(list).DueDay);
    }

    [Fact]
    public async Task Summary_rejects_month_that_is_not_year_and_month()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("InvalidFixedCommitmentSummaryMonth", "test-hash");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var response = await client.GetAsync(
            "/api/fixed-commitments/summary?month=2027-13");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
