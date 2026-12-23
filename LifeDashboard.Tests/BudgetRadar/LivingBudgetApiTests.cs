using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.BudgetRadar;

public class LivingBudgetApiTests
{
    [Fact]
    public async Task Living_budget_can_be_enabled_without_settings_and_tracks_eligible_expenses()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("LivingBudgetUser", "test-hash");
        var account = new Account(user.Id, "Bank", AccountType.Cashflow, 50_000m);
        var dining = new Category(user.Id, "Dining", "D", BucketType.Living, true, false);
        var games = new Category(user.Id, "Games", "G", BucketType.Entertainment, true, false);
        var savings = new Category(user.Id, "Savings", "S", BucketType.Savings, true, false);
        var rent = new FixedCommitment(
            user.Id, "Rent", 15_000m, CommitmentType.Rent, new DateOnly(2026, 1, 1), null);
        var paidRent = Expense(15_000m, new DateOnly(2027, 4, 6), null);
        paidRent.AssociateWithFixedCommitment(rent.Id, new DateOnly(2027, 4, 1));

        // 週期為 2027-04-05 ~ 2027-05-04，今天是 05-02，剩 3 天。
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.Categories.AddRange(dining, games, savings);
            db.FixedCommitments.Add(rent);
            db.Transactions.AddRange(
                paidRent,
                Expense(10_000m, new DateOnly(2027, 4, 10), dining.Id),
                Expense(700m, new DateOnly(2027, 4, 11), games.Id),
                Expense(300m, new DateOnly(2027, 4, 12), null),
                Expense(5_000m, new DateOnly(2027, 4, 13), savings.Id),
                Expense(350m, new DateOnly(2027, 5, 2), dining.Id),
                Expense(3_000m, new DateOnly(2027, 1, 5), dining.Id),
                Expense(3_150m, new DateOnly(2027, 3, 10), dining.Id));
            await db.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer", CustomWebApplicationFactory.CreateJwt(user.Id));
        const string url = "/api/budget/living?currentDate=2027-05-02";

        var before = await client.GetFromJsonAsync<LivingBudgetReadDto>(url);
        Assert.False(before!.IsEnabled);
        Assert.Null(before.TodaySuggested);

        var invalid = await client.PutAsJsonAsync("/api/budget/living",
            new EnableLivingBudgetDto { Payday = 5, ExpectedIncome = 50_000m, LivingLimit = 0m });
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
        var enabled = await client.PutAsJsonAsync("/api/budget/living",
            new EnableLivingBudgetDto { Payday = 5, ExpectedIncome = 50_000m, LivingLimit = 20_000m });
        Assert.Equal(HttpStatusCode.NoContent, enabled.StatusCode);

        var budget = await client.GetFromJsonAsync<LivingBudgetReadDto>(url);
        Assert.True(budget!.IsEnabled);
        Assert.Equal(new DateOnly(2027, 4, 5), budget.PeriodStartDate);
        Assert.Equal(15_000m, budget.FixedCommitmentTotal);
        Assert.Equal(11_350m, budget.Spent);
        Assert.Equal((1, 300m), (budget.UncategorizedCount, budget.UncategorizedAmount));
        Assert.Equal((3, 350m, 3_000m),
            (budget.RemainingDays, budget.TodaySpent, budget.TodaySuggested));

        var past = await client.GetFromJsonAsync<LivingBudgetReadDto>(
            url + "&periodDate=2027-03-10");
        Assert.False(past!.IsCurrentPeriod);
        Assert.Equal(3_150m, past.Spent);
        Assert.Null(past.TodaySuggested);

        // 前三個完整週期為 01-05 ~ 04-04：平均 2,050，向上取整到百元。
        var suggestions = await client.GetFromJsonAsync<CategoryLimitSuggestionsDto>(
            "/api/budget/category-limits/suggestions?currentDate=2027-05-02");
        Assert.Equal(3, suggestions!.CompletedPeriods);
        var item = Assert.Single(suggestions.Items);
        Assert.Equal((dining.Id, 2_050m, 2_100m), (item.CategoryId, item.Average, item.Suggested));

        var insufficient = await client.GetFromJsonAsync<CategoryLimitSuggestionsDto>(
            "/api/budget/category-limits/suggestions?currentDate=2027-03-10");
        Assert.Equal(2, insufficient!.CompletedPeriods);
        Assert.Empty(insufficient.Items);

        await client.DeleteAsync("/api/budget/living");
        Assert.False((await client.GetFromJsonAsync<LivingBudgetReadDto>(url))!.IsEnabled);

        Domain.Entities.Transaction Expense(decimal amount, DateOnly date, Guid? categoryId) =>
            new(user.Id, account.Id, amount, TransactionType.Expense, "test", date)
            {
                CategoryId = categoryId
            };
    }
}
