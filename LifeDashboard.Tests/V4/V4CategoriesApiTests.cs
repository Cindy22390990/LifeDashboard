using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Domain.ValueObjects;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TransactionEntity = LifeDashboard.Domain.Entities.Transaction;

namespace LifeDashboard.Tests.V4;

public sealed class V4CategoriesApiTests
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
    public async Task GetCategories_ShouldReturnReadDto_WhenAuthenticated()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoriesRead", "test-hash");
        var category = new Category(
            user.Id,
            "Dining",
            "🍽",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.SystemSettings.Add(CreateSetting(user.Id));
            db.Categories.Add(category);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/categories");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content
            .ReadFromJsonAsync<CategoryReadDto[]>();

        Assert.NotNull(result);
        var item = Assert.Single(result);
        Assert.Equal(category.Id, item.Id);
        Assert.Equal("Dining", item.Name);
        Assert.Equal("🍽", item.Icon);
        Assert.Equal(BucketType.Living, item.BucketType);
        Assert.True(item.SupportsExpense);
        Assert.False(item.SupportsIncome);
        Assert.NotEqual(default, item.CreatedAt);
        Assert.Equal(0, item.UsageCount);
    }

    [Fact]
    public async Task GetCategories_ShouldReturnEmptyList_WhenUserHasNoCategories()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoriesEmpty", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.SystemSettings.Add(CreateSetting(user.Id));
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/categories");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content
            .ReadFromJsonAsync<CategoryReadDto[]>();

        Assert.NotNull(result);
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetCategories_ShouldNotLeakAnotherUsersCategories()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var owner = new User("V4CategoriesOwner", "test-hash");
        var otherUser = new User("V4CategoriesOther", "test-hash");
        var ownerCategory = new Category(
            owner.Id,
            "Owner",
            "O",
            BucketType.Responsibility,
            supportsExpense: true,
            supportsIncome: false);
        var otherCategory = new Category(
            otherUser.Id,
            "Other",
            "X",
            BucketType.Entertainment,
            supportsExpense: true,
            supportsIncome: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.AddRange(owner, otherUser);
            db.SystemSettings.Add(CreateSetting(owner.Id));
            db.Categories.AddRange(ownerCategory, otherCategory);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, owner.Id);
        using var response = await client.GetAsync("/api/categories");
        var result = await response.Content
            .ReadFromJsonAsync<CategoryReadDto[]>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        var item = Assert.Single(result);
        Assert.Equal(ownerCategory.Id, item.Id);
    }

    [Fact]
    public async Task GetCategories_ShouldReturnUsageCountsForCurrentPayrollPeriod()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoriesUsage", "test-hash");
        const int payday = 15;
        var setting = CreateSetting(user.Id, payday);
        var (startDate, endDate) = GetCurrentBudgetPeriod(payday);
        var account = new Account(user.Id, "Cash", AccountType.Cashflow, 100m);
        var mostUsed = new Category(
            user.Id,
            "Most used",
            "M",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        var lessUsed = new Category(
            user.Id,
            "Less used",
            "L",
            BucketType.Entertainment,
            supportsExpense: true,
            supportsIncome: false);
        var unused = new Category(
            user.Id,
            "Unused",
            "U",
            BucketType.Savings,
            supportsExpense: true,
            supportsIncome: false);
        var transactions = new[]
        {
            CreateTransaction(user.Id, account.Id, mostUsed.Id, startDate),
            CreateTransaction(user.Id, account.Id, mostUsed.Id, endDate),
            CreateTransaction(user.Id, account.Id, lessUsed.Id, startDate.AddDays(1)),
            CreateTransaction(user.Id, account.Id, mostUsed.Id, startDate.AddDays(-1)),
            CreateTransaction(user.Id, account.Id, lessUsed.Id, endDate.AddDays(1))
        };

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.SystemSettings.Add(setting);
            db.Accounts.Add(account);
            db.Categories.AddRange(mostUsed, lessUsed, unused);
            db.Transactions.AddRange(transactions);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/categories");
        var result = await response.Content.ReadFromJsonAsync<CategoryReadDto[]>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        Assert.Equal(2, Assert.Single(result, item => item.Id == mostUsed.Id).UsageCount);
        Assert.Equal(1, Assert.Single(result, item => item.Id == lessUsed.Id).UsageCount);
        Assert.Equal(0, Assert.Single(result, item => item.Id == unused.Id).UsageCount);
    }

    [Fact]
    public async Task GetCategories_ShouldReturnUnauthorized_WhenNoAuthentication()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/categories");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CreateCategory_ShouldPersistSupportedTransactionTypes()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryCreate", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PostAsJsonAsync(
            "/api/categories",
            new CreateCategoryDto
            {
                Name = "Salary",
                Icon = "$",
                BucketType = BucketType.Living,
                SupportsExpense = false,
                SupportsIncome = true
            });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<CategoryDto>();
        Assert.NotNull(result);
        Assert.False(result.SupportsExpense);
        Assert.True(result.SupportsIncome);
    }

    [Fact]
    public async Task CreateCategory_ShouldRejectWhenNoTransactionTypeIsSupported()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4InvalidCategoryCreate", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PostAsJsonAsync(
            "/api/categories",
            new CreateCategoryDto
            {
                Name = "Invalid",
                Icon = "?",
                BucketType = BucketType.Living,
                SupportsExpense = false,
                SupportsIncome = false
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateCategory_ShouldPersistSupportedTransactionTypes()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryUpdate", "test-hash");
        var category = new Category(
            user.Id,
            "Gift",
            "🎁",
            BucketType.Entertainment,
            supportsExpense: true,
            supportsIncome: false);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.SystemSettings.Add(CreateSetting(user.Id));
            db.Categories.Add(category);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var updateResponse = await client.PutAsJsonAsync(
            $"/api/categories/{category.Id}",
            new UpdateCategoryDto
            {
                Name = "Gift",
                Icon = "🎁",
                BucketType = BucketType.Entertainment,
                SupportsExpense = true,
                SupportsIncome = true
            });

        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        using var getResponse = await client.GetAsync("/api/categories");
        var result = await getResponse.Content
            .ReadFromJsonAsync<CategoryReadDto[]>();
        Assert.NotNull(result);
        var updatedCategory = Assert.Single(result);
        Assert.True(updatedCategory.SupportsExpense);
        Assert.True(updatedCategory.SupportsIncome);
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnNoContent_WhenCategoryIsUnusedAndNotDefault()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryDelete", "test-hash");
        var category = new Category(
            user.Id,
            "Unused",
            "U",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);

        await PersistAsync(factory, user, category);

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/categories/{category.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider
            .GetRequiredService<LifeDashboardDbContext>();
        Assert.False(await verifyDb.Categories.AnyAsync(item => item.Id == category.Id));
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnNotFound_WhenCategoryDoesNotExist()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryDeleteMissing", "test-hash");
        await PersistAsync(factory, user);

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync(
            $"/api/categories/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnNotFound_WhenCategoryBelongsToAnotherUser()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var owner = new User("V4CategoryDeleteOwner", "test-hash");
        var otherUser = new User("V4CategoryDeleteOther", "test-hash");
        var category = new Category(
            owner.Id,
            "Other user's category",
            "O",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        await PersistAsync(factory, owner, otherUser, category);

        using var client = CreateAuthenticatedClient(factory, otherUser.Id);
        using var response = await client.DeleteAsync($"/api/categories/{category.Id}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnConflict_WhenCategoryIsUsedByTransaction()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryDeleteUsed", "test-hash");
        var category = new Category(
            user.Id,
            "Used",
            "U",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        var account = new Account(
            user.Id,
            "Cash",
            AccountType.Cashflow,
            100m);
        var transaction = new TransactionEntity(
            user.Id,
            account.Id,
            10m,
            TransactionType.Expense,
            "Category reference",
            new DateOnly(2026, 12, 4))
        {
            CategoryId = category.Id
        };
        await PersistAsync(factory, user, category, account, transaction);

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/categories/{category.Id}");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(StatusCodes.Status409Conflict, problem.Status);
        Assert.Contains("交易", problem.Detail ?? string.Empty);
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnConflict_WhenSoftDeletedTransactionUsesCategory()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryDeleteSoftDeleted", "test-hash");
        var category = new Category(
            user.Id,
            "Soft deleted reference",
            "S",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        var account = new Account(
            user.Id,
            "Cash",
            AccountType.Cashflow,
            100m);
        var transaction = new TransactionEntity(
            user.Id,
            account.Id,
            10m,
            TransactionType.Expense,
            "Soft-deleted category reference",
            new DateOnly(2026, 12, 4))
        {
            CategoryId = category.Id
        };
        transaction.MarkAsDeleted("Test soft delete");
        await PersistAsync(factory, user, category, account, transaction);

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/categories/{category.Id}");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(StatusCodes.Status409Conflict, problem.Status);
    }

    [Fact]
    public async Task DeleteCategory_ShouldReturnConflict_WhenCategoryIsDefault()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4CategoryDeleteDefault", "test-hash");
        var category = new Category(
            user.Id,
            "Default",
            "D",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        var preference = new UserPreference(
            user.Id,
            defaultCategoryId: category.Id);
        await PersistAsync(factory, user, category, preference);

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/categories/{category.Id}");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(StatusCodes.Status409Conflict, problem.Status);
        Assert.Contains("預設", problem.Detail ?? string.Empty);
    }

    private static async Task PersistAsync(
        CustomWebApplicationFactory factory,
        params object[] entities)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        db.AddRange(entities);
        await db.SaveChangesAsync();
    }

    private static SystemSetting CreateSetting(Guid userId, int payday = 1) =>
        new(
            userId,
            "Test",
            payday,
            new AllocationRatio(25, 25, 25, 25));

    private static (DateOnly StartDate, DateOnly EndDate) GetCurrentBudgetPeriod(
        int payday)
    {
        var currentDate = DateOnly.FromDateTime(DateTime.UtcNow);
        var currentMonthPayday = GetPaydayDate(
            currentDate.Year,
            currentDate.Month,
            payday);
        var startDate = currentDate >= currentMonthPayday
            ? currentMonthPayday
            : GetPaydayDate(
                currentDate.AddMonths(-1).Year,
                currentDate.AddMonths(-1).Month,
                payday);
        var nextMonth = startDate.AddMonths(1);
        var endDate = GetPaydayDate(nextMonth.Year, nextMonth.Month, payday)
            .AddDays(-1);
        return (startDate, endDate);
    }

    private static DateOnly GetPaydayDate(int year, int month, int payday) =>
        new(year, month, Math.Min(payday, DateTime.DaysInMonth(year, month)));

    private static TransactionEntity CreateTransaction(
        Guid userId,
        Guid accountId,
        Guid categoryId,
        DateOnly transactionDate) =>
        new(
            userId,
            accountId,
            10m,
            TransactionType.Expense,
            "Category usage",
            transactionDate)
        {
            CategoryId = categoryId
        };
}
