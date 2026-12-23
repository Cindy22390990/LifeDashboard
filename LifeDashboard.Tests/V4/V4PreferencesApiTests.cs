using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.V4;

public sealed class V4PreferencesApiTests
{
    private static HttpClient CreateAuthenticatedClient(
        CustomWebApplicationFactory factory,
        Guid userId)
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(userId));
        return client;
    }

    [Fact]
    public async Task GetPreference_returns_default_expense_account_id()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4PreferenceRead", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_000m);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.UserPreferences.Add(new UserPreference(user.Id, account.Id));
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/preferences");
        var result = await response.Content.ReadFromJsonAsync<UserPreferenceReadDto>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        Assert.Equal(account.Id, result.DefaultExpenseAccountId);
    }

    [Fact]
    public async Task SetDefaultExpenseAccount_persists_id_and_preserves_category()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4PreferenceSet", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_000m);
        var category = new Category(
            user.Id,
            "Dining",
            "◇",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.Categories.Add(category);
            db.UserPreferences.Add(new UserPreference(
                user.Id,
                defaultCategoryId: category.Id));
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            "/api/preferences/default-expense-account",
            new SetDefaultExpenseAccountRequestDto
            {
                DefaultExpenseAccountId = account.Id
            });
        var result = await response.Content.ReadFromJsonAsync<UserPreferenceReadDto>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        Assert.Equal(account.Id, result.DefaultExpenseAccountId);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        var savedPreference = await verifyDb.UserPreferences
            .AsNoTracking()
            .SingleAsync(item => item.UserId == user.Id);
        Assert.Equal(account.Id, savedPreference.DefaultExpenseAccountId);
        Assert.Equal(category.Id, savedPreference.DefaultCategoryId);
    }

    [Fact]
    public async Task SetDefaultExpenseCategory_persists_clears_and_preserves_account()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4PreferenceCategory", "test-hash");
        var account = new Account(user.Id, "Daily", AccountType.Cashflow, 1_000m);
        var category = new Category(
            user.Id, "Dining", "◇", BucketType.Living,
            supportsExpense: true, supportsIncome: false);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.Categories.Add(category);
            db.UserPreferences.Add(new UserPreference(user.Id, account.Id));
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        foreach (var categoryId in new Guid?[] { category.Id, null })
        {
            using var response = await client.PutAsJsonAsync(
                "/api/preferences/default-expense-category",
                new SetDefaultExpenseCategoryRequestDto
                {
                    DefaultExpenseCategoryId = categoryId
                });
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);

            var saved = await client.GetFromJsonAsync<UserPreferenceReadDto>(
                "/api/preferences");
            Assert.NotNull(saved);
            Assert.Equal(categoryId, saved.DefaultExpenseCategoryId);
            Assert.Equal(account.Id, saved.DefaultExpenseAccountId);
        }
    }

    [Theory]
    [InlineData("other-user")]
    [InlineData("income-only")]
    public async Task SetDefaultExpenseCategory_rejects_invalid_category(string invalidCase)
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"V4CategoryInvalid-{invalidCase}", "test-hash");
        var otherUser = new User($"V4CategoryOther-{invalidCase}", "test-hash");
        var isIncomeOnly = invalidCase == "income-only";
        var category = new Category(
            isIncomeOnly ? user.Id : otherUser.Id,
            "Invalid", "◇", BucketType.Living,
            supportsExpense: !isIncomeOnly, supportsIncome: isIncomeOnly);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.AddRange(user, otherUser);
            db.Categories.Add(category);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            "/api/preferences/default-expense-category",
            new SetDefaultExpenseCategoryRequestDto
            {
                DefaultExpenseCategoryId = category.Id
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("missing")]
    [InlineData("other-user")]
    [InlineData("disabled")]
    [InlineData("system")]
    [InlineData("non-cashflow")]
    public async Task SetDefaultExpenseAccount_rejects_invalid_account(string invalidCase)
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User($"V4PreferenceInvalid-{invalidCase}", "test-hash");
        var otherUser = new User($"V4PreferenceOther-{invalidCase}", "test-hash");
        var accountOwner = invalidCase == "other-user" ? otherUser : user;
        var accountType = invalidCase == "non-cashflow"
            ? AccountType.Saving
            : AccountType.Cashflow;
        var account = new Account(
            accountOwner.Id,
            "Invalid account",
            accountType,
            1_000m,
            isSystemAccount: invalidCase == "system");
        if (invalidCase == "disabled")
        {
            account.MarkAsDeleted();
        }

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            if (accountOwner.Id != user.Id)
            {
                db.Users.Add(otherUser);
            }

            if (invalidCase != "missing")
            {
                db.Accounts.Add(account);
            }

            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            "/api/preferences/default-expense-account",
            new SetDefaultExpenseAccountRequestDto
            {
                DefaultExpenseAccountId = invalidCase == "missing"
                    ? Guid.NewGuid()
                    : account.Id
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
