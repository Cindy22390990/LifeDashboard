using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.BudgetPlan;

public sealed class BudgetPlanApiTests
{
    [Fact]
    public async Task Crud_endpoints_create_list_get_update_and_delete_owned_plan()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();
        var owner = await CreateUserAsync(factory, "BudgetPlanApiOwner");
        var otherUser = await CreateUserAsync(factory, "BudgetPlanApiOtherOwner");
        AuthenticateAs(client, owner.Id);

        var createResponse = await client.PostAsJsonAsync(
            "/api/budget-plans",
            new CreateBudgetPlanRequest
            {
                StartDate = new DateOnly(2026, 12, 1),
                EndDate = new DateOnly(2026, 12, 31),
                BudgetLimit = 1500m
            });

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        Assert.NotNull(createResponse.Headers.Location);
        var createdPlan =
            await createResponse.Content.ReadFromJsonAsync<BudgetPlanResponseDto>();
        Assert.NotNull(createdPlan);
        Assert.Equal(1500m, createdPlan.BudgetLimit);
        Assert.Equal(BudgetPlanStatus.Draft, createdPlan.Status);

        var listResponse = await client.GetAsync("/api/budget-plans");
        Assert.Equal(HttpStatusCode.OK, listResponse.StatusCode);
        var plans =
            await listResponse.Content.ReadFromJsonAsync<List<BudgetPlanResponseDto>>();
        Assert.NotNull(plans);
        Assert.Contains(plans, plan => plan.Id == createdPlan.Id);

        var getResponse = await client.GetAsync($"/api/budget-plans/{createdPlan.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        AuthenticateAs(client, otherUser.Id);
        var otherUsersGetResponse =
            await client.GetAsync($"/api/budget-plans/{createdPlan.Id}");
        Assert.Equal(HttpStatusCode.NotFound, otherUsersGetResponse.StatusCode);
        var otherUsersUpdateResponse = await client.PutAsJsonAsync(
            $"/api/budget-plans/{createdPlan.Id}",
            new UpdateBudgetPlanRequest
            {
                StartDate = new DateOnly(2027, 1, 1),
                EndDate = new DateOnly(2027, 1, 31),
                BudgetLimit = 2000m
            });
        Assert.Equal(HttpStatusCode.NotFound, otherUsersUpdateResponse.StatusCode);
        var otherUsersDeleteResponse =
            await client.DeleteAsync($"/api/budget-plans/{createdPlan.Id}");
        Assert.Equal(HttpStatusCode.NotFound, otherUsersDeleteResponse.StatusCode);

        AuthenticateAs(client, owner.Id);
        var updateResponse = await client.PutAsJsonAsync(
            $"/api/budget-plans/{createdPlan.Id}",
            new UpdateBudgetPlanRequest
            {
                StartDate = new DateOnly(2027, 1, 1),
                EndDate = new DateOnly(2027, 1, 31),
                BudgetLimit = 2500m
            });
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        var updatedResponse =
            await client.GetFromJsonAsync<BudgetPlanResponseDto>(
                $"/api/budget-plans/{createdPlan.Id}");
        Assert.NotNull(updatedResponse);
        Assert.Equal(new DateOnly(2027, 1, 1), updatedResponse.StartDate);
        Assert.Equal(2500m, updatedResponse.BudgetLimit);

        var deleteResponse =
            await client.DeleteAsync($"/api/budget-plans/{createdPlan.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        var missingResponse =
            await client.GetAsync($"/api/budget-plans/{createdPlan.Id}");
        Assert.Equal(HttpStatusCode.NotFound, missingResponse.StatusCode);
    }

    [Fact]
    public async Task Create_and_update_return_bad_request_for_invalid_budget_details()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();
        var user = await CreateUserAsync(factory, "BudgetPlanApiValidationOwner");
        AuthenticateAs(client, user.Id);

        var invalidCreateResponse = await client.PostAsJsonAsync(
            "/api/budget-plans",
            new CreateBudgetPlanRequest
            {
                StartDate = new DateOnly(2026, 12, 31),
                EndDate = new DateOnly(2026, 12, 1),
                BudgetLimit = 100m
            });
        Assert.Equal(HttpStatusCode.BadRequest, invalidCreateResponse.StatusCode);

        var createResponse = await client.PostAsJsonAsync(
            "/api/budget-plans",
            new CreateBudgetPlanRequest
            {
                StartDate = new DateOnly(2026, 12, 1),
                EndDate = new DateOnly(2026, 12, 31),
                BudgetLimit = 100m
            });
        var createdPlan =
            await createResponse.Content.ReadFromJsonAsync<BudgetPlanResponseDto>();
        Assert.NotNull(createdPlan);

        var invalidUpdateResponse = await client.PutAsJsonAsync(
            $"/api/budget-plans/{createdPlan.Id}",
            new UpdateBudgetPlanRequest
            {
                StartDate = new DateOnly(2027, 1, 1),
                EndDate = new DateOnly(2027, 1, 31),
                BudgetLimit = -1m
            });
        Assert.Equal(HttpStatusCode.BadRequest, invalidUpdateResponse.StatusCode);
    }

    [Fact]
    public async Task Endpoints_require_authentication()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/budget-plans");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private static async Task<User> CreateUserAsync(
        CustomWebApplicationFactory factory,
        string username)
    {
        var user = new User(username, "test-hash");
        await using var scope = factory.Services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider
            .GetRequiredService<LifeDashboard.Infrastructure.Data.LifeDashboardDbContext>();
        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync();
        return user;
    }

    private static void AuthenticateAs(HttpClient client, Guid userId)
    {
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(userId));
    }
}
