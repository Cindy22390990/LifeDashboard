using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Tests.Helpers;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.Goal;

public class GoalTargetMonthApiTests
{
    [Fact]
    public async Task Target_month_is_created_updated_and_returned_by_get()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("GoalTargetMonthUser", "test-hash");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider
                .GetRequiredService<LifeDashboard.Infrastructure.Data.LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var createResponse = await client.PostAsJsonAsync(
            "/api/goals",
            new CreateGoalDto
            {
                Name = "Travel fund",
                TargetAmount = 5_000m,
                Tier = GoalTier.Tier3_Dream,
                GoalType = GoalType.Saving,
                Note = string.Empty,
                TargetMonth = new DateOnly(2027, 4, 1)
            });

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var createdGoal = await createResponse.Content.ReadFromJsonAsync<GoalDto>();
        Assert.NotNull(createdGoal);
        Assert.Equal(new DateOnly(2027, 4, 1), createdGoal.TargetMonth);

        var updateResponse = await client.PutAsJsonAsync(
            $"/api/goals/{createdGoal.Id}",
            new UpdateGoalDto
            {
                Name = createdGoal.Name,
                TargetAmount = createdGoal.TargetAmount,
                Tier = createdGoal.Tier,
                GoalType = createdGoal.GoalType,
                Note = createdGoal.Note,
                TargetMonth = new DateOnly(2028, 8, 1)
            });

        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);
        var getResponse = await client.GetAsync($"/api/goals/{createdGoal.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        var updatedGoal = await getResponse.Content.ReadFromJsonAsync<GoalDto>();
        Assert.NotNull(updatedGoal);
        Assert.Equal(new DateOnly(2028, 8, 1), updatedGoal.TargetMonth);
    }

    [Fact]
    public async Task Create_rejects_target_month_that_is_not_the_first_day()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await factory.InitializeDatabaseAsync();

        var user = new User("InvalidGoalTargetMonthUser", "test-hash");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var dbContext = scope.ServiceProvider
                .GetRequiredService<LifeDashboard.Infrastructure.Data.LifeDashboardDbContext>();
            dbContext.Users.Add(user);
            await dbContext.SaveChangesAsync();
        }

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(user.Id));

        var response = await client.PostAsJsonAsync(
            "/api/goals",
            new CreateGoalDto
            {
                Name = "Travel fund",
                TargetAmount = 5_000m,
                Tier = GoalTier.Tier3_Dream,
                GoalType = GoalType.Saving,
                Note = string.Empty,
                TargetMonth = new DateOnly(2027, 4, 15)
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
