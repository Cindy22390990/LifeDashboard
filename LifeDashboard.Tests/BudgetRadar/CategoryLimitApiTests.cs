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

public class CategoryLimitApiTests
{
    [Fact]
    public async Task Limits_can_be_saved_cleared_and_report_period_spending()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("CategoryLimitUser", "test-hash");
        var other = new User("CategoryLimitOther", "test-hash");
        var account = new Account(user.Id, "Bank", AccountType.Cashflow, 5_000m);
        var dining = new Category(user.Id, "Dining", "D", BucketType.Living, true, false);
        var savings = new Category(user.Id, "Savings", "S", BucketType.Savings, true, false);
        var foreign = new Category(other.Id, "Foreign", "F", BucketType.Living, true, false);
        var date = new DateOnly(2027, 4, 10);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.AddRange(user, other);
            db.SystemSettings.Add(new SystemSetting(
                user.Id,
                "Test",
                5,
                new Domain.ValueObjects.AllocationRatio(100, 0, 0, 0)));
            db.Accounts.Add(account);
            db.Categories.AddRange(dining, savings, foreign);
            db.Transactions.AddRange(
                new Domain.Entities.Transaction(user.Id, account.Id, 620m, TransactionType.Expense, "in", date)
                    { CategoryId = dining.Id },
                new Domain.Entities.Transaction(user.Id, account.Id, 99m, TransactionType.Expense, "old", date.AddMonths(-3))
                    { CategoryId = dining.Id });
            await db.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer", CustomWebApplicationFactory.CreateJwt(user.Id));

        Task<HttpResponseMessage> PutAsync(params UpdateCategoryLimitItemDto[] items) =>
            client.PutAsJsonAsync(
                "/api/budget/category-limits",
                new UpdateCategoryLimitsDto { Items = items });
        async Task<CategoryLimitItemDto> ReadAsync()
        {
            var result = await client.GetFromJsonAsync<CategoryLimitsReadDto>(
                "/api/budget/category-limits?currentDate=2027-04-10");
            return Assert.Single(result!.Items);
        }

        Assert.Equal(HttpStatusCode.NoContent,
            (await PutAsync(new UpdateCategoryLimitItemDto(dining.Id, 800m))).StatusCode);
        var saved = await ReadAsync();
        Assert.Equal((dining.Id, 800m, 620m), (saved.CategoryId, saved.Limit, saved.Spent));

        // 任一項目無效時，其他項目也不可儲存。
        Assert.Equal(HttpStatusCode.BadRequest, (await PutAsync(
            new UpdateCategoryLimitItemDto(dining.Id, 1m),
            new UpdateCategoryLimitItemDto(savings.Id, 100m))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await PutAsync(
            new UpdateCategoryLimitItemDto(foreign.Id, 100m))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await PutAsync(
            new UpdateCategoryLimitItemDto(dining.Id, 0m))).StatusCode);
        Assert.Equal(800m, (await ReadAsync()).Limit);

        await PutAsync(new UpdateCategoryLimitItemDto(dining.Id, null));
        Assert.Null((await ReadAsync()).Limit);
    }
}
