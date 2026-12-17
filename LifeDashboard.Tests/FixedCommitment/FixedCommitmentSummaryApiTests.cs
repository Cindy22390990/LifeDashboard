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
