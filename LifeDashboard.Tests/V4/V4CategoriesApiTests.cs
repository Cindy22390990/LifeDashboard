using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;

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
}
